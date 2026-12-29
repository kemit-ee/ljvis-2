import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import type { TFunction } from 'i18next';
import type { CarrierPenaltyForm } from '../../types';
import {
  confirmCarrierPenaltyForm,
  publishCarrierPenaltyForm,
  saveCarrierPenaltyForm,
  saveProceedingOutcome,
} from '../../api';
import { applyValidationError } from '../../../../shared/api/errors';
import { hasProceeding } from '../../proceedingOutcome';
import { getAssociatedPersons } from '../../../xroad/api';
import type { XRoadAssociatedPerson } from '../../../xroad/types';
import { useCompanySearch } from '../../../xroad/hooks/useCompanySearch';
import { useClassifiers } from '../../../classifiers/ClassifierProvider';
import { usePersonSearch } from '../../../xroad/hooks/usePersonSearch';
import {
  VIOLATION_FIELDS,
  isNaturalPerson,
  toFormValues,
  type CarrierPenaltyFormValues,
} from './carrierPenaltyValues';
import { loadCompoundPrefill } from './compoundPrefill';

type SubmitMode = 'save' | 'confirm' | 'publish';
export type PrefillStatus = 'loaded' | 'incomplete' | 'notFound' | 'failed' | null;

const createValidationSchema = (t: TFunction) => {
  const required = t('forms.carrier_penalty.validation.api.required');
  const notFuture = Yup.string().test(
    'not-future',
    t('forms.carrier_penalty.validation.api.future_date_not_allowed'),
    (value) => !value || new Date(value) <= new Date(),
  );
  const personOnly = {
    is: isNaturalPerson,
    then: (schema: Yup.StringSchema) => schema.trim().required(required),
  };
  return Yup.object({
    subjectType: Yup.string().required(required),
    punishedPersonFirstName: Yup.string().when('subjectType', personOnly),
    punishedPersonLastName: Yup.string().when('subjectType', personOnly),
    punishedPersonIdCode: Yup.string().test(
      'id-code-or-birth-date',
      t('forms.carrier_penalty.validation.api.id_code_or_birth_date_required'),
      function (value) {
        const { subjectType, punishedPersonBirthDate } = this.parent as CarrierPenaltyFormValues;
        return !isNaturalPerson(subjectType) || !!value?.trim() || !!punishedPersonBirthDate;
      },
    ),
    punishedPersonBirthDate: notFuture,
    companyName: Yup.string().trim().required(required),
    companyRegCode: Yup.string().trim().required(required),
    controlDate: notFuture,
    violationStartDate: notFuture.when('violationEndDate', {
      is: (end?: string) => !!end,
      then: (schema) => schema.required(required),
    }),
    violationEndDate: notFuture.test(
      'end-before-start',
      t('forms.carrier_penalty.validation.api.end_before_start'),
      function (value) {
        const { violationStartDate } = this.parent as CarrierPenaltyFormValues;
        return !value || !violationStartDate || value >= violationStartDate;
      },
    ),
    proceedingStartDate: notFuture,
    proceedingType: Yup.string().when('proceedingReferenceNumber', {
      is: (nr?: string) => !!nr?.trim(),
      then: (schema) => schema.required(required),
    }),
  });
};

export function useCarrierPenaltyForm(
  form: CarrierPenaltyForm | undefined,
  onSaved: (id?: string) => void,
  onConfirmed?: () => void,
  onPublished?: () => void,
) {
  const { t } = useTranslation();
  const { values: classifierValues } = useClassifiers();
  const submitMode = useRef<SubmitMode>('save');
  const [formError, setFormError] = useState<string | null>(null);
  const [prefillStatus, setPrefillStatus] = useState<PrefillStatus>(null);
  const [persons, setPersons] = useState<XRoadAssociatedPerson[] | null>(null);
  const [personsError, setPersonsError] = useState(false);
  // Rikkumiste plokk hoiab valikuid enda sees; uus võti laadib need vormi väärtustest uuesti.
  const [violationsKey, setViolationsKey] = useState(0);

  const initialValues = useMemo(() => toFormValues(form), [form]);
  const validationSchema = useMemo(() => createValidationSchema(t), [t]);

  const formik = useFormik<CarrierPenaltyFormValues>({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: async (values, { setFieldError }) => {
      setFormError(null);
      const mode = submitMode.current;
      const person = isNaturalPerson(values.subjectType);
      const payload: CarrierPenaltyForm = {
        ...values,
        punishedPersonIdCode: person ? values.punishedPersonIdCode : '',
        punishedPersonFirstName: person ? values.punishedPersonFirstName : '',
        punishedPersonLastName: person ? values.punishedPersonLastName : '',
        punishedPersonBirthDate: person ? values.punishedPersonBirthDate : '',
        id: form?.id ?? '',
      };
      try {
        if (mode === 'publish' && form?.id) {
          if (hasProceeding(values)) {
            await saveProceedingOutcome(
              'carrier_penalty',
              form.id,
              values.enforcementDecision,
              values.proceedingClosureBasis,
            );
          }
          await publishCarrierPenaltyForm(form.id);
          onPublished?.();
        } else if (mode === 'confirm') {
          await confirmCarrierPenaltyForm(payload);
          onConfirmed?.();
        } else {
          const result = await saveCarrierPenaltyForm(payload);
          onSaved(result[0]?.id != null ? String(result[0].id) : undefined);
        }
      } catch (e) {
        const handled = applyValidationError(
          e,
          (field, message) => {
            // Rikkumiste viga ei kuulu ühegi üksiku välja juurde.
            if (field === 'violations' || (VIOLATION_FIELDS as string[]).includes(field)) {
              setFormError(message ?? null);
            } else {
              setFieldError(field, message);
            }
          },
          (code) => t(`forms.carrier_penalty.validation.api.${code}`),
          setFormError,
        );
        if (!handled) console.error('Save failed', e);
      }
    },
  });

  // Formik võtab laaditud vormi väärtused üle alles pärast renderdust. Rikkumiste plokk kirjutab oma
  // valikud kohe vormile ja tühjendaks enne seda avatuna salvestatud rikkumised.
  const valuesReady = useMemo(
    () => JSON.stringify(formik.initialValues) === JSON.stringify(initialValues),
    [formik.initialValues, initialValues],
  );

  const submit = (mode: SubmitMode) => {
    submitMode.current = mode;
    return formik.submitForm();
  };

  const triggerConfirm = async () => {
    const hasViolation = VIOLATION_FIELDS.some((f) => formik.values[f].length > 0);
    if (!hasViolation) {
      setFormError(t('forms.carrier_penalty.validation.api.violation_required'));
      return;
    }
    if (!formik.values.violationStartDate) {
      await formik.setFieldTouched('violationStartDate', true, false);
      formik.setFieldError(
        'violationStartDate',
        t('forms.carrier_penalty.validation.api.required'),
      );
      return;
    }
    await submit('confirm');
  };

  const resetForm = () => {
    formik.resetForm();
    setFormError(null);
    setPrefillStatus(null);
    setViolationsKey((k) => k + 1);
  };

  const companySearch = useCompanySearch({
    onCompanyFound: (company) => {
      setPersons(null);
      formik.setValues((prev) => ({
        ...prev,
        companyName: company.companyName,
        companyRegCode: company.registryCode || prev.companyRegCode,
        companyAddress: company.address || prev.companyAddress,
        companyCountryCode: 'EE',
      }));
    },
  });

  const personSearch = usePersonSearch({
    onPersonFound: (person) => {
      formik.setValues((prev) => ({
        ...prev,
        punishedPersonFirstName: person.firstName,
        punishedPersonLastName: person.lastName,
        punishedPersonBirthDate: person.dateOfBirth || prev.punishedPersonBirthDate,
      }));
    },
  });

  /** Vedajaga seotud füüsilised isikud äriregistrist, et tegevjuhti ei peaks käsitsi sisestama. */
  const loadPersons = async () => {
    setPersonsError(false);
    const regCode = formik.values.companyRegCode.trim();
    if (!regCode) return;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const all = await getAssociatedPersons(regCode);
      setPersons(
        all.filter((p) => p.personType === 'F' && (!p.endDate || p.endDate.slice(0, 10) >= today)),
      );
    } catch {
      setPersons(null);
      setPersonsError(true);
    }
  };

  const pickPerson = (person: XRoadAssociatedPerson) => {
    formik.setValues((prev) => ({
      ...prev,
      punishedPersonIdCode: /^\d{11}$/.test(person.identityCode ?? '') ? person.identityCode : '',
      punishedPersonFirstName: person.firstName ?? '',
      punishedPersonLastName: person.nameOrBusinessName,
      punishedPersonBirthDate: '',
    }));
  };

  const prefillFromCompound = async () => {
    setPrefillStatus(null);
    if (!formik.values.compoundFormNumber.trim()) return;
    try {
      const placeName = (value?: string) =>
        classifierValues.find(
          (c) => c.classifierCode === 'EHAK' && String(c.classifierValueKey) === String(value),
        )?.name ?? (/^\d+$/.test(value ?? '') ? '' : (value ?? ''));
      const prefill = await loadCompoundPrefill(formik.values.compoundFormNumber, placeName);
      if (!prefill) {
        setPrefillStatus('notFound');
        return;
      }
      setPersons(null);
      // Tühi väli kontrollkaardil ei kustuta seda, mis vormile on juba sisestatud.
      const filled = Object.fromEntries(
        Object.entries(prefill.values).filter(([, v]) => (Array.isArray(v) ? v.length > 0 : !!v)),
      );
      await formik.setValues((prev) => ({ ...prev, ...filled }));
      setViolationsKey((k) => k + 1);
      setPrefillStatus(prefill.incomplete ? 'incomplete' : 'loaded');
    } catch {
      setPrefillStatus('failed');
    }
  };

  return {
    formik,
    formError,
    valuesReady,
    save: () => submit('save'),
    triggerConfirm,
    triggerPublish: () => submit('publish'),
    resetForm,
    violationsKey,
    companySearch,
    personSearch,
    persons,
    personsError,
    loadPersons,
    pickPerson,
    prefillFromCompound,
    prefillStatus,
  };
}

export type CarrierPenaltyFormState = ReturnType<typeof useCarrierPenaltyForm>;

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import dayjs from 'dayjs';
import type {
  ForeignViolationForm,
  ForeignViolationFormViolation,
} from '../../../control-forms/types';
import {
  saveForeignViolationForm,
  confirmForeignViolationForm,
  publishForeignViolationForm,
  checkDuplicateForeignViolationForm,
  getCarrierRegistryEmail,
} from '../../api';
import type { Organisation } from '../../../organisations/types';
import { listOrganisations } from '../../../organisations/api';
import { applyValidationError } from '../../../../shared/api/errors';
import { sanitizeText } from '../../../../hooks/formTextUtils';
import { useAuth } from '../../../auth/AuthContext';
import { useClassifiers } from '../../../classifiers/ClassifierProvider';
import { toIsoDate, toIsoTime } from '../../../../hooks/dateUtils';
import { getAssociatedPersons } from '../../../xroad/api';
import type { XRoadAssociatedPerson } from '../../../xroad/types';
import { useCompanySearch } from '../../../xroad/hooks/useCompanySearch';
import { useMtrLicenceSearch } from '../../../xroad/hooks/useMtrLicenceSearch';
import { useVehicleSearch } from '../../../xroad/hooks/useVehicleSearch';

export function useForeignViolationForm(
  form: ForeignViolationForm | undefined,
  onSaved: (id?: string) => void,
  onConfirmed?: () => void,
  onPublished?: () => void,
  /** Vorm on muudetav; vaatamisel MTR-i päringut automaatselt ei tehta. */
  isEditable = true,
) {
  const { t } = useTranslation();
  const { user: authUser } = useAuth();
  const { getByCode, getChildren } = useClassifiers();
  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  // Leitud number kehtib ainult nende andmete kohta, millega see küsiti.
  const [mtrLicence, setMtrLicence] = useState<{ query: string; number: string } | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<{
    id: number;
    formNumber: string;
    status: string;
  } | null>(null);
  const [associatedPersons, setAssociatedPersons] = useState<
    XRoadAssociatedPerson[]
  >([]);
  const [associatedPersonsLoading, setAssociatedPersonsLoading] =
    useState(false);
  const isEdit = !!form;
  const pendingConfirm = useRef(false);
  const pendingPublish = useRef(false);

  useEffect(() => {
    listOrganisations().then(setOrganisations).catch(console.error);
  }, []);

  const validationSchema = Yup.object({
    reportingCountryCode: Yup.string().required(
      t('forms.foreign_violation.validation.required'),
    ),
    reportingAuthority: Yup.string().required(
      t('forms.foreign_violation.validation.required'),
    ),
    inspectionCountryCode: Yup.string().required(
      t('forms.foreign_violation.validation.required'),
    ),
    inspectionDate: Yup.string().required(
      t('forms.foreign_violation.validation.required'),
    ),
    // Üldine "Kontrolli tulemus" on kohustuslik vaid siis, kui rikkumisi ei
    // ole valitud (violations tühi) — sel juhul toimib see üldise fallback'ina.
    // Kui rikkumised on valitud, on igal rikkumisel oma sanctionCode (vt allpool).
    sanctionCode: Yup.string().when('violations', {
      is: (violations: unknown) =>
        !Array.isArray(violations) || violations.length === 0,
      then: (schema) =>
        schema.required(t('forms.foreign_violation.validation.required')),
      otherwise: (schema) => schema.optional(),
    }),
    recommendedMeasureCode: Yup.string().when('violations', {
      is: (violations: unknown) =>
        !Array.isArray(violations) || violations.length === 0,
      then: (schema) =>
        schema.required(t('forms.foreign_violation.validation.required')),
      otherwise: (schema) => schema.optional(),
    }),
    // sanctionCode on per-rikkumine VALIKULINE lihtsal salvestamisel — see
    // pidi olema täidetav/muudetav ka pärast kaardi loomist, mitte kohe
    // salvestamist blokeeriv (nt 20261124110000 migreeritud read on
    // {code}-ainult, ja create-from-ncr.yml ei suuda alati sanctionCode'i
    // tuletada, vt fixture TEST-NCR-TRANSFER-03 tühja penaltiesImposed'iga).
    // Kinnitamisel/avalikustamisel on täitmine kohustuslik — vt allpool
    // onSubmit'i isConfirming/isPublishing haru, mis kontrollib seda eraldi,
    // formik context'ita (Yup.when ei saa siin formik pending-ref'ile ligi).
    violations: Yup.array().of(
      Yup.object({
        code: Yup.string().required(),
        sanctionCode: Yup.string().optional(),
        sanctionNotes: Yup.string().optional(),
        recommendedMeasureCode: Yup.string().optional(),
        recommendedMeasureNotes: Yup.string().optional(),
      }),
    ),
    recommendedMeasureNotes: Yup.string().optional(),
    minorViolationsCount: Yup.string().matches(
      /^\d{0,3}$/,
      t('forms.foreign_violation.validation.minorViolationsCount'),
    ),
    dataEntryDate: Yup.string().required(
      t('forms.foreign_violation.validation.required'),
    ),
    inspectorFirstName: Yup.string().required(
      t('forms.foreign_violation.validation.required'),
    ),
    inspectorLastName: Yup.string().required(
      t('forms.foreign_violation.validation.required'),
    ),
    inspectorOrganisationId: Yup.string().required(
      t('forms.foreign_violation.validation.required'),
    ),
    inspectorProfession: Yup.string().optional(),
    files: Yup.mixed().test(
      'no-invalid-files',
      t('forms.foreign_violation.filesHelper'),
      (value) => {
        const filesArray = Array.isArray(value)
          ? value
          : JSON.parse(typeof value === 'string' ? value || '[]' : '[]');
        return !filesArray.some(
          (f: { isValid?: boolean }) => f.isValid === false,
        );
      },
    ),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id: form?.id ?? '',
      formNumber: form?.formNumber ?? '',
      version: form?.version ?? 1,
      reportingCountryCode: form?.reportingCountryCode ?? '',
      reportingAuthority: form?.reportingAuthority ?? '',
      inspectionCountryCode: form?.inspectionCountryCode ?? '',
      inspectionDate: form?.inspectionDate ?? '',
      inspectionTime: form?.inspectionTime ?? '00:00:00',
      inspectionAddressLine1: form?.inspectionAddressLine1 ?? '',
      inspectionAddressLine2: form?.inspectionAddressLine2 ?? '',
      inspectionRegion: form?.inspectionRegion ?? '',
      inspectionCity: form?.inspectionCity ?? '',
      companyRegCode: form?.companyRegCode ?? '',
      companyName: form?.companyName ?? '',
      companyCountryCode: form?.companyCountryCode ?? '',
      companyAddressLine1: form?.companyAddressLine1 ?? '',
      companyAddressLine2: form?.companyAddressLine2 ?? '',
      companyCity: form?.companyCity ?? '',
      companyPostalCode: form?.companyPostalCode ?? '',
      driverFirstName: form?.driverFirstName ?? '–',
      driverLastName: form?.driverLastName ?? '–',
      vehicleRegNr: form?.vehicleRegNr ?? '',
      vehicleMake: form?.vehicleMake ?? '',
      vehicleModel: form?.vehicleModel ?? '',
      vehicleCountryCode: form?.vehicleCountryCode ?? '',
      vehicleVin: form?.vehicleVin ?? '',
      vehicleFirstRegistration: form?.vehicleFirstRegistration ?? '',
      vehicleBodyType: form?.vehicleBodyType ?? '',
      licenceCopyNumber: form?.licenceCopyNumber ?? '',
      violationDescription: form?.violationDescription ?? '',
      minorViolationsCount: form?.minorViolationsCount ?? '',
      sanctionCode: form?.sanctionCode ?? 'KORRAS',
      sanctionNotes: form?.sanctionNotes ?? '',
      additionalSanctionCodes: form?.additionalSanctionCodes ?? [],
      recommendedMeasureCode: form?.recommendedMeasureCode ?? 'PUUDUVAD',
      recommendedMeasureNotes: form?.recommendedMeasureNotes ?? '',
      recommendedMeasureGeneralNotes: form?.notes ?? '',
      violations: form?.violations ?? [],
      dataEntryDate: form?.dataEntryDate ?? dayjs().format('YYYY-MM-DD'),
      klimClarificationDate: form?.klimClarificationDate ?? '',
      carrierExplanationDate: form?.carrierExplanationDate ?? '',
      penaltyValidUntil: form?.penaltyValidUntil ?? '',
      penaltyExpiredOrProcessed: form?.penaltyExpiredOrProcessed ?? false,
      akvkNextMeetingDate: form?.akvkNextMeetingDate ?? '',
      commissionLastDecisionDate: form?.commissionLastDecisionDate ?? '',
      adminProcedureDecision: form?.adminProcedureDecision ?? '',
      foreignAuthorityProposal: form?.foreignAuthorityProposal ?? false,
      notifyCarrier: form?.notifyCarrier ?? false,
      notifyLaborInspector: form?.notifyLaborInspector ?? false,
      notificationHistory: form?.notificationHistory ?? [],
      carrierRegistryEmail: form?.carrierRegistryEmail ?? '',
      inspectorFirstName: form?.inspectorFirstName ?? authUser?.firstname ?? '',
      inspectorLastName: form?.inspectorLastName ?? authUser?.lastname ?? '',
      inspectorOrganisationId:
        form?.inspectorOrganisationId ?? authUser?.organisationcode ?? '',
      inspectorUnit: form?.inspectorUnit ?? authUser?.structuralunit ?? '',
      inspectorProfession:
        form?.inspectorProfession ?? authUser?.jobtitle ?? '',
    },
    validationSchema,
    onSubmit: async (values, { setFieldError }) => {
      try {
        const isConfirming = pendingConfirm.current;
        const isPublishing = pendingPublish.current;
        pendingConfirm.current = false;
        pendingPublish.current = false;

        // Per-rikkumise sanctionCode on valikuline lihtsal salvestamisel
        // (Yup schema), aga kohustuslik enne kinnitamist/avalikustamist —
        // kontrollitakse siin, formik context'ist sõltumatult, sest
        // pendingConfirm/pendingPublish on refid, mitte formik state.
        if (isConfirming || isPublishing) {
          const violationsArr = Array.isArray(values.violations)
            ? (values.violations as ForeignViolationFormViolation[])
            : [];
          const missingIndex = violationsArr.findIndex(
            (v) => !v.sanctionCode || !String(v.sanctionCode).trim(),
          );
          if (missingIndex !== -1) {
            setFieldError(
              `violations[${missingIndex}].sanctionCode`,
              t('forms.foreign_violation.validation.required'),
            );
            return;
          }
        }

        const trimmedValues = {
          ...values,
          inspectionDate: toIsoDate(values.inspectionDate),
          inspectionTime: toIsoTime(values.inspectionTime),
          dataEntryDate: toIsoDate(values.dataEntryDate),
          vehicleFirstRegistration: toIsoDate(values.vehicleFirstRegistration),
          klimClarificationDate: toIsoDate(values.klimClarificationDate as string | undefined),
          carrierExplanationDate: toIsoDate(values.carrierExplanationDate as string | undefined),
          penaltyValidUntil: toIsoDate(values.penaltyValidUntil as string | undefined),
          akvkNextMeetingDate: toIsoDate(values.akvkNextMeetingDate as string | undefined),
          commissionLastDecisionDate: toIsoDate(values.commissionLastDecisionDate as string | undefined),
          violations: Array.isArray(values.violations)
            ? JSON.stringify(values.violations)
            : (values.violations ?? '[]'),
          additionalSanctionCodes: Array.isArray(values.additionalSanctionCodes)
            ? JSON.stringify(values.additionalSanctionCodes)
            : (values.additionalSanctionCodes ?? '[]'),
          // resql declares these as type:string (NULLIF(:x,'')::BOOLEAN);
          // a bare boolean is rejected by turnerrainer/resql -> send 'true'/'false'.
          penaltyExpiredOrProcessed: String(values.penaltyExpiredOrProcessed ?? false),
          foreignAuthorityProposal: String(values.foreignAuthorityProposal ?? false),
          notifyCarrier: String(values.notifyCarrier ?? false),
          notifyLaborInspector: String(values.notifyLaborInspector ?? false),
          inspectionAddressLine1: sanitizeText(values.inspectionAddressLine1),
          inspectionAddressLine2: sanitizeText(values.inspectionAddressLine2),
          inspectionRegion: sanitizeText(values.inspectionRegion),
          inspectionCity: sanitizeText(values.inspectionCity),
          companyRegCode: sanitizeText(values.companyRegCode),
          companyName: sanitizeText(values.companyName),
          companyAddressLine1: sanitizeText(values.companyAddressLine1),
          companyAddressLine2: sanitizeText(values.companyAddressLine2 as string),
          companyCity: sanitizeText(values.companyCity),
          companyPostalCode: sanitizeText(values.companyPostalCode),
          driverFirstName: sanitizeText(values.driverFirstName),
          driverLastName: sanitizeText(values.driverLastName),
          vehicleRegNr: sanitizeText(values.vehicleRegNr),
          vehicleMake: sanitizeText(values.vehicleMake),
          vehicleModel: sanitizeText(values.vehicleModel),
          vehicleVin: sanitizeText(values.vehicleVin),
          vehicleBodyType: sanitizeText(values.vehicleBodyType),
          licenceCopyNumber: sanitizeText(values.licenceCopyNumber),
          recommendedMeasureNotes: sanitizeText(values.recommendedMeasureNotes),
          inspectorFirstName: sanitizeText(values.inspectorFirstName),
          inspectorLastName: sanitizeText(values.inspectorLastName),
          inspectorProfession: sanitizeText(values.inspectorProfession),
          violationDescription: sanitizeText(values.violationDescription as string),
          sanctionNotes: sanitizeText(values.sanctionNotes as string),
          notes: sanitizeText(values.recommendedMeasureGeneralNotes as string),
          adminProcedureDecision: sanitizeText(values.adminProcedureDecision as string),
        };
        const payload = {
          ...trimmedValues,
          id: form?.id ?? '',
        } as unknown as ForeignViolationForm;
        const result = isConfirming
          ? await confirmForeignViolationForm(payload)
          : form?.id && isPublishing
            ? await publishForeignViolationForm(form.id)
            : await saveForeignViolationForm(payload);
        if (isConfirming && onConfirmed) {
          onConfirmed();
        } else if (isPublishing && onPublished) {
          onPublished();
        } else {
          onSaved(result[0]?.id);
        }
      } catch (e) {
        if (
          !applyValidationError(e, setFieldError, (code) =>
            t(`forms.foreign_violation.validation.api.${code}`),
          )
        ) {
          console.error('Save failed', e);
        }
      }
    },
  });

  // p.6: äriregistri e-post kuvatakse vedaja nime kõrval — eraldi päring
  // (mitte osa põhi-GET-ist), et see ei aeglustaks kaardi igakordset avamist.
  useEffect(() => {
    if (!form?.companyRegCode) return;
    getCarrierRegistryEmail(form.companyRegCode, form?.id)
      .then((res) => {
        formik.setFieldValue('carrierRegistryEmail', res?.email ?? '');
      })
      .catch(() => {
        formik.setFieldValue('carrierRegistryEmail', '');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form?.companyRegCode, form?.id]);

  // Tõenäoline duplikaat: sama riik, kontrolli kuupäev, sõiduk ja rikkumised. Ettevõtet ei
  // võrrelda, sest NCR-teatest loodud kaardil registrikoodi ei ole.
  const violationCodes = (
    Array.isArray(formik.values.violations)
      ? (formik.values.violations as ForeignViolationFormViolation[])
      : []
  )
    .map((v) => v.code)
    .filter(Boolean)
    .join(',');
  const duplicateInspectionDate = toIsoDate(formik.values.inspectionDate);

  useEffect(() => {
    const { reportingCountryCode, vehicleRegNr, minorViolationsCount } = formik.values;
    if (!reportingCountryCode || !vehicleRegNr || !duplicateInspectionDate) {
      setDuplicateWarning(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      checkDuplicateForeignViolationForm({
        reportingCountryCode: reportingCountryCode as string,
        vehicleRegNr: vehicleRegNr as string,
        inspectionDate: duplicateInspectionDate,
        violationCodes,
        minorViolationsCount: String(minorViolationsCount ?? ''),
        excludeId: String(form?.id ?? ''),
      })
        .then((res) => {
          if (!cancelled) {
            setDuplicateWarning(
              res?.[0]
                ? { id: res[0].id, formNumber: res[0].formNumber, status: res[0].status }
                : null,
            );
          }
        })
        .catch(() => {
          if (!cancelled) setDuplicateWarning(null);
        });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formik.values.reportingCountryCode,
    formik.values.vehicleRegNr,
    duplicateInspectionDate,
    violationCodes,
    formik.values.minorViolationsCount,
    form?.id,
  ]);

  const orgOptions = organisations.map((o) => ({
    label: o.name,
    value: o.code,
  }));

  const structureUnits = useMemo(() => {
    const orgCode = formik.values.inspectorOrganisationId as string;
    if (!orgCode) return [];
    // backward-compat: vana DB-s võib olla numbriline ID string ('1') — leia kood või ID järgi
    const org = organisations.find(
      (o) => o.code === orgCode || String(o.id) === orgCode,
    );
    if (!org) return [];
    return getByCode('STRUCTURE_UNIT')
      .filter((e) => e.description === org.code)
      .map((e) => ({ code: e.code, name: e.name }));
  }, [getByCode, organisations, formik.values.inspectorOrganisationId]);

  const handleOrgChange = (
    val:
      | { value: string; label: string | React.ReactNode }
      | readonly { value: string; label: string | React.ReactNode }[]
      | null,
  ) => {
    const newOrgId =
      val && !Array.isArray(val) && 'value' in val
        ? (val as { value: string }).value
        : '';
    formik.setFieldValue('inspectorOrganisationId', newOrgId);
    formik.setFieldValue('inspectorUnit', '');
  };

  const {
    searchByRegCode,
    searchByName,
    error: companySearchError,
    setError: setCompanySearchError,
    pickerResults: companyPickerResults,
    handleCompanyPicked: onCompanyPicked,
    closePicker: closeCompanyPicker,
  } = useCompanySearch({
    onCompanyFound: (company) => {
      formik.setFieldValue('companyName', company.companyName);
      formik.setFieldValue('companyAddressLine1', company.address);
      formik.setFieldValue('companyCity', company.city);
      formik.setFieldValue('companyPostalCode', company.postalCode);
      if (company.registryCode) {
        // Nime järgi otsingul jäi registrikood täitmata — kanna see samuti üle.
        formik.setFieldValue('companyRegCode', company.registryCode);
        formik.setFieldValue('companyCountryCode', 'EE');
      }
      setAssociatedPersons([]);
      setAssociatedPersonsLoading(true);
      getAssociatedPersons(company.registryCode)
        .then(setAssociatedPersons)
        .catch(console.error)
        .finally(() => setAssociatedPersonsLoading(false));
      formik.setFieldValue('carrierRegistryEmail', '');
      getCarrierRegistryEmail(company.registryCode, form?.id)
        .then((res) => {
          formik.setFieldValue('carrierRegistryEmail', res?.email ?? '');
        })
        .catch(() => {
          formik.setFieldValue('carrierRegistryEmail', '');
        });
    },
  });

  const handleCompanyRegCodeSearch = () =>
    searchByRegCode(formik.values.companyRegCode);
  const handleCompanyNameSearch = () => searchByName(formik.values.companyName);

  const {
    searchByRegNr: searchVehicle,
    error: vehicleSearchError,
    setError: setVehicleSearchError,
  } = useVehicleSearch({
    onVehicleFound: (vehicle) => {
      formik.setFieldValue('vehicleMake', vehicle.make ?? '');
      formik.setFieldValue('vehicleModel', vehicle.model ?? '');
      formik.setFieldValue('vehicleVin', vehicle.vin ?? '');
      formik.setFieldValue('vehicleBodyType', vehicle.bodyType ?? '');
      formik.setFieldValue(
        'vehicleFirstRegistration',
        vehicle.firstRegistrationDate ?? '',
      );
      formik.setFieldValue('vehicleCountryCode', 'EE');
    },
  });

  const handleVehicleSearch = () => searchVehicle(formik.values.vehicleRegNr);

  const { companyRegCode, companyCountryCode, vehicleRegNr } = formik.values;
  const mtrQuery = [companyCountryCode, companyRegCode, vehicleRegNr].join('|');
  const {
    search: searchMtrLicence,
    error: licenceCopyNumberError,
    setError: setLicenceCopyNumberError,
  } = useMtrLicenceSearch({
    sourceType: 'foreign_violation_form',
    onLicenceFound: (number) => {
      setMtrLicence({ query: mtrQuery, number });
      // Teatest või käsitsi sisestatud numbrit üle ei kirjutata: erinevust näitab vorm.
      formik.setValues((v) =>
        v.licenceCopyNumber?.trim() ||
        v.companyRegCode !== companyRegCode ||
        v.vehicleRegNr !== vehicleRegNr
          ? v
          : { ...v, licenceCopyNumber: number },
      );
    },
  });
  const handleLicenceCopyNumberSearch = () => {
    setMtrLicence(null);
    return searchMtrLicence({
      // NCR-teates ettevõtte riiki ei ole; tühja riigi korral eeldatakse Eesti vedajat.
      companyCountryCode: companyCountryCode || 'EE',
      companyRegCode,
      vehicleRegNr,
    });
  };
  const mtrLicenceCopyNumber = mtrLicence?.query === mtrQuery ? mtrLicence.number : null;

  // Otsing käivitub ise, kui Eesti vedaja registrikood ja sõiduki number on olemas.
  useEffect(() => {
    if (
      !isEditable ||
      (companyCountryCode && companyCountryCode !== 'EE') ||
      !/^\d{8}$/.test(companyRegCode?.trim() ?? '') ||
      !vehicleRegNr?.trim()
    ) {
      return;
    }
    // Viide, et numbri trükkimise ajal iga tähe järel päringut ei tehtaks.
    const timer = setTimeout(handleLicenceCopyNumberSearch, 800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- otsing ainult nende andmete muutumisel
  }, [isEditable, mtrQuery]);

  const counties = useMemo(
    () =>
      getByCode('EHAK')
        .filter((e) => e.parentKey === null && e.isValid !== false)
        .map((e) => ({ id: e.classifierValueKey, name: e.name })),
    [getByCode],
  );

  const companyCitiesParishes = useMemo(
    () =>
      formik.values.companyAddressLine2
        ? getChildren('EHAK', Number(formik.values.companyAddressLine2)).map((e) => ({ id: e.classifierValueKey, name: e.name }))
        : [],
    [formik.values.companyAddressLine2, getChildren],
  );

  const handleCompanyCountyChange = () => {
    formik.setFieldValue('companyCity', '');
  };

  const inspectionCitiesParishes = useMemo(
    () =>
      formik.values.inspectionRegion
        ? getChildren('EHAK', Number(formik.values.inspectionRegion)).map((e) => ({ id: e.classifierValueKey, name: e.name }))
        : [],
    [formik.values.inspectionRegion, getChildren],
  );

  const handleInspectionRegionChange = () => {
    formik.setFieldValue('inspectionCity', '');
  };

  const handleStructuralUnitChange = (
    val:
      | { value: string; label: string | React.ReactNode }
      | readonly { value: string; label: string | React.ReactNode }[]
      | null,
  ) => {
    if (val && !Array.isArray(val) && 'value' in val) {
      formik.setFieldValue('inspectorUnit', (val as { value: string }).value);
    } else {
      formik.setFieldValue('inspectorUnit', '');
    }
  };

  const triggerConfirm = () => {
    pendingConfirm.current = true;
    formik.submitForm();
  };

  const triggerPublish = () => {
    pendingPublish.current = true;
    formik.submitForm();
  };

  return {
    formik,
    isEdit,
    triggerConfirm,
    triggerPublish,
    structureUnits,
    orgOptions,
    handleOrgChange,
    handleStructuralUnitChange,
    companySearchError,
    setCompanySearchError,
    vehicleSearchError,
    setVehicleSearchError,
    licenceCopyNumberError,
    setLicenceCopyNumberError,
    mtrLicenceCopyNumber,
    duplicateWarning,
    handleCompanyRegCodeSearch,
    handleCompanyNameSearch,
    handleVehicleSearch,
    handleLicenceCopyNumberSearch,
    companyPickerResults,
    onCompanyPicked,
    closeCompanyPicker,
    associatedPersons,
    associatedPersonsLoading,
    counties,
    companyCitiesParishes,
    handleCompanyCountyChange,
    inspectionCitiesParishes,
    handleInspectionRegionChange,
  };
}

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Alert,
  Card,
  ChoiceGroup,
  Heading,
  Select,
  Text,
  Textarea,
  TextField,
} from '@tedi-design-system/react/tedi';
import { AsyncButton } from '../../../../shared/components/AsyncButton';
import { formatDate, toIsoDate } from '../../../../hooks/dateUtils';
import { useAuth } from '../../../auth/AuthContext';
import { useClassifiers } from '../../../classifiers/ClassifierProvider';
import type { ClassifierEntry } from '../../../classifiers/types';
import type { XRoadAssociatedPerson } from '../../../xroad/types';
import { CompanyPickerModal } from '../CompanyPickerModal';
import { ModalResultSection } from '../DriveRestForm/ModalResultSection/ModalResultSection';
import { ProceedingOutcomeFields } from '../ProceedingOutcomeFields/ProceedingOutcomeFields';
import { MaskedDateField } from '../shared/MaskedDateField';
import {
  isNaturalPerson,
  type CarrierPenaltyFormValues,
} from '../../pages/carrier-penalty/carrierPenaltyValues';
import type { CarrierPenaltyFormState } from '../../pages/carrier-penalty/useCarrierPenaltyForm';
import styles from '../../pages/carrier-penalty/CarrierPenaltyFormPage.module.css';

const SUBJECT_TYPES = ['legal_person', 'transport_manager', 'executive'];
const PROCEEDING_TYPES = [
  { value: 'KIIR', labelKey: 'forms.sp_form.proceedingTypeKiir' },
  { value: 'YLD', labelKey: 'forms.sp_form.proceedingTypeYld' },
];

// Mooduli tasemel, sest ModalResultSection kasutab loendit useEffect'i sõltuvusena.
const MAIN_FIELDS = ['violations5612006', 'violations1652014', 'violations200215'];
const ROOMA1_FIELDS = ['violations5932008'];
const POSTING_FIELDS = ['violations20201057'];

type TextKey = {
  [K in keyof CarrierPenaltyFormValues]: CarrierPenaltyFormValues[K] extends string ? K : never;
}[keyof CarrierPenaltyFormValues];

interface Props {
  state: CarrierPenaltyFormState;
  /** Vaaterežiimi andmed, kui need ei tule vormilt endalt (varasem versioon). */
  snapshotValues?: CarrierPenaltyFormValues;
  gridClass: string;
  readOnly: boolean;
  formStatus?: string;
}

const subtree = (all: ClassifierEntry[], rootCode: string): ClassifierEntry[] => {
  const root = all.find((c) => c.code === rootCode && !c.parentKey);
  if (!root) return [];
  const level2 = all.filter((c) => c.parentKey === root.classifierValueKey);
  const keys = new Set(level2.map((c) => c.classifierValueKey));
  return [root, ...level2, ...all.filter((c) => c.parentKey != null && keys.has(c.parentKey))];
};

const personLabel = (p: XRoadAssociatedPerson) =>
  `${[p.firstName, p.nameOrBusinessName].filter(Boolean).join(' ')} (${p.roleText})`;

export function CarrierPenaltyFormFields({
  state,
  snapshotValues,
  gridClass,
  readOnly,
  formStatus,
}: Props) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const { values: classifierValues, getByCode } = useClassifiers();
  const { formik, companySearch, personSearch, persons } = state;
  const values = snapshotValues ?? formik.values;
  const person = isNaturalPerson(values.subjectType);
  const canQueryXtee = hasPermission('xtee.query');

  // Filtreeritakse otse loendist: getByCode() jätaks alles ainult ühe sama koodiga rea,
  // aga sama rikkumise kood võib olla mitme ülemrea all.
  const violations = useMemo(
    () => classifierValues.filter((c) => c.classifierCode === 'DRIVING_VIOLATION'),
    [classifierValues],
  );
  const rooma1 = useMemo(() => subtree(violations, 'ROOMA_I'), [violations]);
  const posting = useMemo(() => subtree(violations, 'LAHETAMINE'), [violations]);
  const main = useMemo(() => {
    const extracted = new Set([...rooma1, ...posting].map((c) => c.classifierValueKey));
    return violations.filter((c) => !extracted.has(c.classifierValueKey));
  }, [violations, rooma1, posting]);

  const countryOptions = useMemo(
    () =>
      getByCode('COUNTRY')
        .filter((c) => c.isValid !== false)
        .map((c) => ({ value: c.code, label: c.name }))
        .sort((a, b) => a.label.localeCompare(b.label, 'et')),
    [getByCode],
  );

  const label = (key: string) => t(`forms.carrier_penalty.${key}`);
  const errorOf = (key: TextKey) =>
    formik.touched[key] && formik.errors[key]
      ? { helper: { text: formik.errors[key] as string, type: 'error' as const } }
      : {};

  const view = (key: TextKey, shown?: string) => (
    <Text key={key}>
      <b>{label(key)}:</b> {shown ?? values[key]}
    </Text>
  );
  const textField = (key: TextKey, maxLength: number, required = false) =>
    readOnly ? (
      view(key)
    ) : (
      <TextField
        id={key}
        label={label(key)}
        value={values[key]}
        onChange={(v) => formik.setFieldValue(key, v)}
        required={required}
        input={{ maxLength }}
        {...errorOf(key)}
      />
    );
  const dateField = (key: TextKey, required = false) =>
    readOnly ? (
      view(key, formatDate(values[key]))
    ) : (
      <MaskedDateField
        id={key}
        label={label(key)}
        monthYearSelectType="grid"
        disableFuture
        required={required}
        selected={values[key] ? new Date(values[key]) : undefined}
        onSelect={(v) => formik.setFieldValue(key, v ? toIsoDate(v) : '')}
        placeholder={t('common.dateFieldPlaceholder')}
        inputProps={errorOf(key)}
      />
    );
  const withButton = (
    field: React.ReactNode,
    buttonKey: string,
    onClick: () => Promise<unknown>,
    visible = true,
  ) =>
    readOnly || !visible ? (
      field
    ) : (
      <div className={styles['search-row']}>
        <div className={styles['search-wrapper']}>{field}</div>
        <AsyncButton type="button" visualType="secondary" onClick={onClick}>
          {label(buttonKey)}
        </AsyncButton>
      </div>
    );
  const violationSection = (checks: ClassifierEntry[], fields: string[], single?: boolean) =>
    (readOnly || state.valuesReady) && (
    <ModalResultSection
      key={`${fields[0]}-${state.violationsKey}-${readOnly}`}
      checks={checks}
      type="drivingViolation"
      setFieldValue={readOnly ? undefined : formik.setFieldValue}
      readOnly={readOnly}
      scopedFields={fields}
      initialViolations={Object.fromEntries(
        fields.map((f) => [f, values[f as keyof CarrierPenaltyFormValues]]),
      ) as never}
      singleCheckbox={single}
      hideTitle
    />
  );

  return (
    <>
      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">{label('compoundSection')}</Heading>
          <div className={gridClass}>
            {readOnly && values.compoundFormKey && hasPermission('compound_form.read') ? (
              <Text>
                <b>{label('compoundFormNumber')}:</b>{' '}
                <Link to={`/control-forms/compound/${values.compoundFormKey}`}>
                  {values.compoundFormNumber}
                </Link>
              </Text>
            ) : readOnly ? (
              view('compoundFormNumber')
            ) : (
              withButton(
                <TextField
                  id="compoundFormNumber"
                  label={label('compoundFormNumber')}
                  value={values.compoundFormNumber}
                  onChange={(v) =>
                    // Käsitsi muudetud number ei viita enam varem leitud kaardile.
                    formik.setValues((prev) => ({
                      ...prev,
                      compoundFormNumber: v,
                      compoundFormKey: v === prev.compoundFormNumber ? prev.compoundFormKey : '',
                    }))
                  }
                  input={{ maxLength: 50 }}
                  {...errorOf('compoundFormNumber')}
                />,
                'prefillButton',
                state.prefillFromCompound,
                hasPermission('compound_form.read'),
              )
            )}
            {dateField('controlDate')}
            {textField('vehicleRegNr', 20)}
          </div>
          {!readOnly && state.prefillStatus && (
            <Alert
              size="small"
              className="mt-05"
              type={state.prefillStatus === 'loaded' ? 'success' : 'warning'}
            >
              {label(`prefill.${state.prefillStatus}`)}
            </Alert>
          )}
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">{label('companySection')}</Heading>
          <div className={gridClass}>
            {withButton(
              textField('companyName', 300, true),
              'searchButton',
              () => companySearch.searchByName(values.companyName),
              canQueryXtee,
            )}
            {withButton(
              textField('companyRegCode', 20, true),
              'searchButton',
              () => companySearch.searchByRegCode(values.companyRegCode),
              canQueryXtee,
            )}
            {readOnly ? (
              view(
                'companyCountryCode',
                countryOptions.find((o) => o.value === values.companyCountryCode)?.label ??
                  values.companyCountryCode,
              )
            ) : (
              <Select
                id="companyCountryCode"
                label={label('companyCountryCode')}
                options={countryOptions}
                value={countryOptions.find((o) => o.value === values.companyCountryCode) ?? null}
                onChange={(o) =>
                  formik.setFieldValue(
                    'companyCountryCode',
                    (o as { value?: string } | null)?.value ?? '',
                  )
                }
                isClearable
              />
            )}
            {textField('companyAddress', 500)}
            {textField('companyLicenceNumber', 50)}
          </div>
          {!readOnly && companySearch.error && (
            <Alert
              type="warning"
              size="small"
              className="mt-05"
              onClose={() => companySearch.setError(false)}
            >
              {label('companyNotFound')}
            </Alert>
          )}
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">{label('subjectSection')}</Heading>
          {readOnly ? (
            view('subjectType', label(`subjectTypes.${values.subjectType}`))
          ) : (
            <ChoiceGroup
              id="subjectType"
              name="subjectType"
              inputType="radio"
              label={label('subjectType')}
              required
              value={[values.subjectType]}
              items={SUBJECT_TYPES.map((value) => ({
                id: `subjectType_${value}`,
                value,
                label: label(`subjectTypes.${value}`),
              }))}
              onChange={(v) => formik.setFieldValue('subjectType', Array.isArray(v) ? v[0] : v)}
            />
          )}
          {person && (
            <>
              {!readOnly && canQueryXtee && (
                <div className="mt-1 mb-1">
                  <AsyncButton
                    type="button"
                    visualType="secondary"
                    disabled={!values.companyRegCode.trim()}
                    onClick={state.loadPersons}
                  >
                    {label('loadPersonsButton')}
                  </AsyncButton>
                  {persons && persons.length > 0 && (
                    <Select
                      id="associatedPerson"
                      label={label('associatedPerson')}
                      className="mt-05"
                      options={persons.map((p, i) => ({ value: String(i), label: personLabel(p) }))}
                      onChange={(o) => {
                        const picked = persons[Number((o as { value?: string } | null)?.value)];
                        if (picked) state.pickPerson(picked);
                      }}
                    />
                  )}
                  {(state.personsError || persons?.length === 0) && (
                    <Alert type="warning" size="small" className="mt-05">
                      {label(state.personsError ? 'personsFailed' : 'personsNotFound')}
                    </Alert>
                  )}
                </div>
              )}
              <div className={gridClass}>
                {withButton(
                  textField('punishedPersonIdCode', 20),
                  'searchButton',
                  () => personSearch.searchByPersonalCode(values.punishedPersonIdCode),
                  hasPermission('xtee.query.rahvastikuregister'),
                )}
                {textField('punishedPersonFirstName', 100, true)}
                {textField('punishedPersonLastName', 100, true)}
                {dateField('punishedPersonBirthDate')}
              </div>
              {!readOnly && (personSearch.error || personSearch.notFound) && (
                <Alert type="warning" size="small" className="mt-05">
                  {label(personSearch.notFound ? 'personNotFound' : 'personSearchFailed')}
                </Alert>
              )}
            </>
          )}
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">{label('violationSection')}</Heading>
          <div className={gridClass}>
            {dateField('violationStartDate', true)}
            {dateField('violationEndDate')}
          </div>
          {/* Plokk eemaldaks rikkumised vormilt, kui klassifikaator pole veel laaditud. */}
          {violations.length > 0 && (
            <>
              <Heading element="h4" className="mt-1">{label('drivingViolations')}</Heading>
              {violationSection(main, MAIN_FIELDS)}
              {rooma1.length > 0 && (
                <>
                  <Heading element="h4" className="mt-1">{label('rooma1Violations')}</Heading>
                  {violationSection(rooma1, ROOMA1_FIELDS, true)}
                </>
              )}
              {posting.length > 0 && (
                <>
                  <Heading element="h4" className="mt-1">{label('postingViolations')}</Heading>
                  {violationSection(posting, POSTING_FIELDS)}
                </>
              )}
            </>
          )}
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">{label('proceedingSection')}</Heading>
          {readOnly ? (
            view(
              'proceedingType',
              t(PROCEEDING_TYPES.find((p) => p.value === values.proceedingType)?.labelKey ?? '') ||
                values.proceedingType,
            )
          ) : (
            <ChoiceGroup
              id="proceedingType"
              name="proceedingType"
              inputType="radio"
              label={label('proceedingType')}
              value={[values.proceedingType]}
              items={[{ value: '', labelKey: 'forms.carrier_penalty.proceedingNone' }, ...PROCEEDING_TYPES].map(
                (p) => ({ id: `proceedingType_${p.value || 'none'}`, value: p.value, label: t(p.labelKey) }),
              )}
              onChange={(v) => {
                const type = (Array.isArray(v) ? v[0] : v) ?? '';
                formik.setValues((prev) => ({
                  ...prev,
                  proceedingType: type,
                  proceedingReferenceNumber: type ? prev.proceedingReferenceNumber : '',
                }));
              }}
              {...errorOf('proceedingType')}
            />
          )}
          <div className={`${gridClass} mt-1`}>
            {(readOnly || values.proceedingType) && textField('proceedingReferenceNumber', 50)}
            {dateField('proceedingStartDate')}
            {textField('proceedingOfficerName', 200)}
            {textField('proceedingUnit', 200)}
          </div>
          <div className="mt-1">
            {readOnly ? (
              view('notes')
            ) : (
              <Textarea
                id="notes"
                label={label('notes')}
                value={values.notes}
                onChange={(v) => formik.setFieldValue('notes', v)}
                input={{ maxLength: 4000 }}
                {...errorOf('notes')}
              />
            )}
          </div>
        </Card.Content>
      </Card>

      <ProceedingOutcomeFields
        status={formStatus}
        enforcementDecision={values.enforcementDecision}
        proceedingClosureBasis={values.proceedingClosureBasis}
        onChange={(field, value) => formik.setFieldValue(field, value)}
      />

      {companySearch.pickerResults.length > 0 && (
        <CompanyPickerModal
          companies={companySearch.pickerResults}
          onSelect={companySearch.handleCompanyPicked}
          onClose={companySearch.closePicker}
        />
      )}
    </>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { FormikProps } from 'formik';
import {
  Button,
  Card,
  Heading,
  Select,
  TextField,
  Textarea,
  Text,
  Checkbox,
  ChoiceGroup,
  Alert,
  Accordion,
  AccordionItem,
  AccordionItemHeader,
  AccordionItemContent,
} from '@tedi-design-system/react/tedi';
import { formatDate, toIsoDate } from '../../../../hooks/dateUtils';
import { MaskedDateField } from '../shared/MaskedDateField';
import { MaskedTimeField } from '../shared/MaskedTimeField';
import { CompanyPickerModal } from '../CompanyPickerModal';
import {
  EU_VIOLATION_GROUPS,
  FOREIGN_VIOLATION_SANCTION_OPTIONS,
  FOREIGN_VIOLATION_RECOMMENDED_MEASURE_OPTIONS,
  effectiveRecommendedMeasures,
} from '../../../../constants/constants';
import { useAuth } from '../../../auth/AuthContext';
import { PERMISSIONS } from '../../../../constants/constants';
import { useClassifiers } from '../../../classifiers/ClassifierProvider';
import type { XRoadCompany, XRoadAssociatedPerson } from '../../../xroad/types';
import styles from '../../../control-forms/pages/foreign-violation-form/ForeignViolationFormPage.module.css';
import type {
  ForeignViolationForm,
  ForeignViolationFormViolation,
  NcrSource,
  NotificationHistoryEntry,
} from '../../types';
import {
  matchInfringements,
  NcrHint,
  NcrInfringementHint,
  NcrMessageHint,
  NcrMinorHint,
  NcrPenaltiesImposedHint,
  NcrPenaltiesRequestedHint,
  NcrUnmatchedInfringements,
} from './NcrHint';
import { MtrLicenceNotice } from './MtrLicenceNotice';
import { useClassifierLabel } from '../../../classifiers/useClassifierLabel';
import { FileUploadBlock } from '../shared/FileUploadBlock.tsx';
import { AsyncButton } from '../../../../shared/components/AsyncButton.tsx';
import { useExpandedWhenSelected } from '../../hooks/useExpandedWhenSelected';

interface ForeignViolationFormFieldsProps {
  formik: FormikProps<ForeignViolationForm & Record<string, unknown>>;
  readOnly: boolean;
  isDesktop: boolean;
  orgOptions: { label: string; value: string }[];
  structureUnits: { code: string; name: string }[];
  companySearchError?: boolean;
  setCompanySearchError?: (v: boolean) => void;
  vehicleSearchError?: boolean;
  setVehicleSearchError?: (v: boolean) => void;
  /** Tõlkevõti või null. */
  licenceCopyNumberError?: string | null;
  setLicenceCopyNumberError?: (v: string | null) => void;
  /** MTR-ist leitud tegevusloa ärakirja number. */
  mtrLicenceCopyNumber?: string | null;
  handleOrgChange?: (
    val:
      | { value: string; label: string | React.ReactNode }
      | readonly { value: string; label: string | React.ReactNode }[]
      | null,
  ) => void;
  handleStructuralUnitChange?: (
    val:
      | { value: string; label: string | React.ReactNode }
      | readonly { value: string; label: string | React.ReactNode }[]
      | null,
  ) => void;
  handleCompanyRegCodeSearch?: () => void;
  handleCompanyNameSearch?: () => void;
  handleVehicleSearch?: () => void;
  handleLicenceCopyNumberSearch?: () => void;
  counties?: { id: number; name: string }[];
  companyCitiesParishes?: { id: number; name: string }[];
  handleCompanyCountyChange?: () => void;
  inspectionCitiesParishes?: { id: number; name: string }[];
  handleInspectionRegionChange?: () => void;
  companyPickerResults?: XRoadCompany[];
  onCompanyPicked?: (company: XRoadCompany) => void;
  closeCompanyPicker?: () => void;
  associatedPersons?: XRoadAssociatedPerson[];
  associatedPersonsLoading?: boolean;
  formType?: string;
  showAdminSection?: boolean;
  /** NCR-teade, millest kaart loodi; algsed andmed kuvatakse väljade all. */
  ncr?: NcrSource | null;
}

const recommendedMeasureOptions = FOREIGN_VIOLATION_RECOMMENDED_MEASURE_OPTIONS;

const sanctionOptions = FOREIGN_VIOLATION_SANCTION_OPTIONS;

export function ForeignViolationFormFields({
  formik,
  readOnly,
  isDesktop,
  orgOptions,
  structureUnits,
  companySearchError,
  setCompanySearchError,
  vehicleSearchError,
  setVehicleSearchError,
  licenceCopyNumberError,
  setLicenceCopyNumberError,
  mtrLicenceCopyNumber,
  handleOrgChange,
  handleStructuralUnitChange,
  handleCompanyRegCodeSearch,
  handleCompanyNameSearch,
  handleVehicleSearch,
  handleLicenceCopyNumberSearch,
  counties = [],
  companyCitiesParishes = [],
  handleCompanyCountyChange,
  inspectionCitiesParishes = [],
  handleInspectionRegionChange,
  companyPickerResults,
  onCompanyPicked,
  closeCompanyPicker,
  associatedPersons,
  associatedPersonsLoading,
  showAdminSection,
  ncr,
}: ForeignViolationFormFieldsProps) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const canNotifyCarrier = hasPermission(PERMISSIONS.CARRIER_NOTIFICATION_SEND);
  const { getByCode } = useClassifiers();
  const { label: classifierLabel } = useClassifierLabel();
  const ncrCountry = (code?: string | null) =>
    code ? classifierLabel('COUNTRY', code) : '';
  const { values, errors, touched, setFieldValue } = formik;
  const [showAdditionalSanctions, setShowAdditionalSanctions] = useState(false);

  // violations on nüüd objektide massiiv (p.2): {code, sanctionCode, ...}[].
  // violationEntries/violationCodes on mugavusabistajad, mida kasutatakse
  // nii checkbox-gruppide kui rikkumisepõhiste sanktsiooniplokkide juures.
  const violationEntries = Array.isArray(values.violations)
    ? (values.violations as ForeignViolationFormViolation[])
    : [];
  const violationCodes = violationEntries.map((v) => v.code);
  const ncrInfringements = matchInfringements(violationEntries, ncr);
  // Valitud rikkumisega plokk on alati avatud, et rikkumine oleks kogu aeg näha.
  // Avatud ka siis, kui kõik NCR-i rikkumised on vormilt eemaldatud — teate andmed jäävad näha.
  const euViolationsAccordion = useExpandedWhenSelected(
    violationEntries.length > 0 || ncrInfringements.rest.length > 0,
  );

  // Valitud rikkumise rida on ühtlasi sanktsiooniploki pealkiri
  // ("<rikkumine> — Kontrolli tulemus"), et sama teksti ei kuvataks kaks korda.
  const violationLabel = (
    label: string | React.ReactNode,
    entry?: ForeignViolationFormViolation,
  ) => {
    if (!entry) return label;
    return (
      <strong>
        {label}
        {' — '}
        {t('forms.foreign_violation.sanctionBasicInfo')}
      </strong>
    );
  };

  const euViolationGroups = EU_VIOLATION_GROUPS.map((group) => ({
    ...group,
    label: t(group.labelKey),
    items: group.items.map((item) => ({
      ...item,
      label: t(item.labelKey),
    })),
  }));

  const countriesBase = useMemo(
    () =>
      getByCode('COUNTRY')
        .filter((c) => readOnly || c.isValid !== false)
        .map((c) => ({ value: c.code, label: c.name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [getByCode, readOnly],
  );
  const countries = countriesBase;
  const countriesWithEmpty = useMemo(
    () => [{ value: '', label: '\u2014' }, ...countriesBase],
    [countriesBase],
  );

  // Kontrolli koha riik on lukustatud teate saatnud riigi (reportingCountryCode)
  // külge (p.1) — sünkroonitakse alati, ka kui reportingCountryCode muutub
  // pärast esialgset täitmist.
  useEffect(() => {
    if (
      !readOnly &&
      values.inspectionCountryCode !== values.reportingCountryCode
    ) {
      setFieldValue('inspectionCountryCode', values.reportingCountryCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.reportingCountryCode, readOnly]);

  const isCompanyEstonia = values.companyCountryCode === 'EE';
  const isInspectionEstonian = values.inspectionCountryCode === 'EE';

  const countyOptions = useMemo(
    () => [
      { value: '', label: '\u2014' },
      ...counties.map((c) => ({ value: String(c.id), label: c.name })),
    ],
    [counties],
  );
  const cityOptions = useMemo(
    () => [
      { value: '', label: '\u2014' },
      ...companyCitiesParishes.map((c) => ({
        value: String(c.id),
        label: c.name,
      })),
    ],
    [companyCitiesParishes],
  );
  const inspectionCityOptions = useMemo(
    () => [
      { value: '', label: '\u2014' },
      ...inspectionCitiesParishes.map((c) => ({
        value: String(c.id),
        label: c.name,
      })),
    ],
    [inspectionCitiesParishes],
  );

  return (
    <div>
      {!readOnly &&
        companyPickerResults &&
        companyPickerResults.length > 0 &&
        onCompanyPicked &&
        closeCompanyPicker && (
          <CompanyPickerModal
            companies={companyPickerResults}
            onSelect={onCompanyPicked}
            onClose={closeCompanyPicker}
          />
        )}

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.reportingBasicInfo')}
          </Heading>
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            {/* NCR-ist loodud kaardil on teate saatnud riik lukus — vt
                create-from-ncr.yml, mis täidab välja NCR ncrFrom järgi. */}
            <div>
              <Select
                id="reportingCountry"
                label={t('forms.foreign_violation.reportingCountry')}
                options={countries}
                value={
                  countries.find(
                    (o) => o.value === values.reportingCountryCode,
                  ) ?? null
                }
                onChange={(val) =>
                  setFieldValue(
                    'reportingCountryCode',
                    val && !Array.isArray(val)
                      ? (val as { value: string }).value
                      : '',
                  )
                }
                required={!readOnly}
                disabled={readOnly || !!values.erruNcrMessageKey}
                {...(!readOnly &&
                touched.reportingCountryCode &&
                errors.reportingCountryCode
                  ? {
                      helper: {
                        text: errors.reportingCountryCode as string,
                        type: 'error' as const,
                      },
                    }
                  : {})}
              />
              <NcrHint value={ncrCountry(ncr?.ncrFrom)} />
            </div>
            <div>
              <TextField
                id="reportingAuthority"
                label={t('forms.foreign_violation.reportingAuthority')}
                value={(values.reportingAuthority as string) ?? ''}
                input={{ maxLength: 600 }}
                onChange={(v) => setFieldValue('reportingAuthority', v)}
                required={!readOnly}
                disabled={readOnly}
                {...(!readOnly &&
                touched.reportingAuthority &&
                errors.reportingAuthority
                  ? {
                      helper: {
                        text: errors.reportingAuthority as string,
                        type: 'error' as const,
                      },
                    }
                  : {})}
              />
              <NcrHint value={ncr?.originatingAuthority} />
            </div>
          </div>
          <NcrMessageHint ncr={ncr} />
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.inspectionBasicInfo')}
          </Heading>
          <div
            className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}
            style={{ alignItems: 'start' }}
          >
            <div
              className={
                styles[isDesktop ? 'date-row-desktop' : 'date-row-mobile']
              }
            >
              <div>
                <MaskedDateField
                  id="inspectionDate"
                  label={t('forms.foreign_violation.inspectionDate')}
                  monthYearSelectType="grid"
                  disableFuture
                  selected={
                    values.inspectionDate
                      ? new Date(values.inspectionDate as string)
                      : undefined
                  }
                  onSelect={(v) =>
                    setFieldValue('inspectionDate', toIsoDate(v))
                  }
                  placeholder={t('common.dateFieldPlaceholder')}
                  required={!readOnly}
                  inputProps={
                    readOnly
                      ? { disabled: true }
                      : touched.inspectionDate && errors.inspectionDate
                        ? {
                            helper: {
                              text: errors.inspectionDate as string,
                              type: 'error' as const,
                            },
                          }
                        : undefined
                  }
                />
                <NcrHint
                  value={
                    ncr?.checkDate ? formatDate(ncr.checkDate.slice(0, 10)) : ''
                  }
                />
              </div>
              <MaskedTimeField
                id="inspectionTime"
                label={t('forms.foreign_violation.inspectionTime')}
                value={
                  (values.inspectionTime as string | undefined)?.slice(0, 5) ??
                  undefined
                }
                onChange={(v) =>
                  setFieldValue(
                    'inspectionTime',
                    v ? (v.length === 5 ? `${v}:00` : v) : '',
                  )
                }
                placeholder={t('common.timeFieldPlaceholder')}
                disabled={readOnly}
                inputProps={
                  !readOnly && touched.inspectionTime && errors.inspectionTime
                    ? {
                        helper: {
                          text: errors.inspectionTime as string,
                          type: 'error' as const,
                        },
                      }
                    : undefined
                }
              />
            </div>
            <div />
            <TextField
              id="inspectionAddressLine1"
              label={t('forms.foreign_violation.inspectionAddressLine1')}
              value={(values.inspectionAddressLine1 as string) ?? ''}
              input={{ maxLength: 300 }}
              onChange={(v) => setFieldValue('inspectionAddressLine1', v)}
              disabled={readOnly}
            />
            <TextField
              id="inspectionAddressLine2"
              label={t('forms.foreign_violation.inspectionAddressLine2')}
              value={(values.inspectionAddressLine2 as string) ?? ''}
              input={{ maxLength: 300 }}
              onChange={(v) => setFieldValue('inspectionAddressLine2', v)}
              disabled={readOnly}
            />
            {isInspectionEstonian ? (
              <Select
                id="inspectionRegion"
                label={t('forms.foreign_violation.inspectionRegion')}
                options={countyOptions}
                value={
                  countyOptions.find(
                    (o) => o.value === String(values.inspectionRegion ?? ''),
                  ) ?? null
                }
                onChange={(val) => {
                  const v =
                    val && !Array.isArray(val)
                      ? (val as { value: string }).value
                      : '';
                  setFieldValue('inspectionRegion', v);
                  handleInspectionRegionChange?.();
                }}
                disabled={readOnly}
              />
            ) : !isInspectionEstonian ? (
              <TextField
                id="inspectionRegion"
                label={t('forms.foreign_violation.inspectionRegion')}
                value={(values.inspectionRegion as string) ?? ''}
                onChange={(v) => setFieldValue('inspectionRegion', v)}
                input={{ maxLength: 100 }}
                disabled={readOnly}
              />
            ) : null}
            {isInspectionEstonian ? (
              <Select
                id="inspectionCity"
                label={t('forms.foreign_violation.inspectionCity')}
                options={inspectionCityOptions}
                value={
                  inspectionCityOptions.find(
                    (o) => o.value === String(values.inspectionCity ?? ''),
                  ) ?? null
                }
                onChange={(val) =>
                  setFieldValue(
                    'inspectionCity',
                    val && !Array.isArray(val)
                      ? (val as { value: string }).value
                      : '',
                  )
                }
                disabled={readOnly || !values.inspectionRegion}
              />
            ) : !isInspectionEstonian ? (
              <TextField
                id="inspectionCity"
                label={t('forms.foreign_violation.inspectionCity')}
                value={(values.inspectionCity as string) ?? ''}
                onChange={(v) => setFieldValue('inspectionCity', v)}
                input={{ maxLength: 100 }}
                disabled={readOnly}
              />
            ) : null}
            <div>
              <Select
                id="inspectionCountry"
                label={t('forms.foreign_violation.inspectionCountry')}
                options={countries}
                value={
                  countries.find(
                    (o) => o.value === values.inspectionCountryCode,
                  ) ?? null
                }
                onChange={() => {
                  // Väli on lukustatud reportingCountryCode külge — vt allolev
                  // useEffect (import ülal) — kasutajal ei ole seda vaja käsitsi
                  // muuta, "Loo kontrollkaart" (create-from-ncr.yml) täidab selle
                  // teate saatnud riigi järgi.
                }}
                required={!readOnly}
                disabled
                helper={{
                  text: t('forms.foreign_violation.inspectionCountryAutoHint'),
                  type: 'hint' as const,
                }}
              />
              <NcrHint value={ncrCountry(ncr?.ncrFrom)} />
            </div>
          </div>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.companyBasicInfo')}
          </Heading>
          {companySearchError && (
            <div className="mb-1">
              <Alert
                type="danger"
                size="small"
                onClose={() => setCompanySearchError?.(false)}
              >
                {t('common.noResults')}
              </Alert>
            </div>
          )}
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            {readOnly ? (
              <>
                <TextField
                  id="companyRegCode"
                  label={t('forms.foreign_violation.companyRegCode')}
                  value={(values.companyRegCode as string) ?? ''}
                  disabled
                />
                <div>
                  <TextField
                    id="companyName"
                    label={t('forms.foreign_violation.companyName')}
                    value={(values.companyName as string) ?? ''}
                    disabled
                  />
                  <NcrHint value={ncr?.transportUndertakingName} />
                </div>
              </>
            ) : (
              <>
                <div className={styles['select-row']}>
                  <div className={styles['select-wrapper']}>
                    <TextField
                      id="companyRegCode"
                      label={t('forms.foreign_violation.companyRegCode')}
                      value={(values.companyRegCode as string) ?? ''}
                      input={{ maxLength: 20 }}
                      onChange={(v) => setFieldValue('companyRegCode', v)}
                    />
                  </div>
                  <AsyncButton
                    type="button"
                    onClick={() => handleCompanyRegCodeSearch?.()}
                  >
                    {t('common.search')}
                  </AsyncButton>
                </div>
                <div>
                  <div className={styles['select-row']}>
                    <div className={styles['select-wrapper']}>
                      <TextField
                        id="companyName"
                        label={t('forms.foreign_violation.companyName')}
                        value={(values.companyName as string) ?? ''}
                        input={{ maxLength: 300 }}
                        onChange={(v) => setFieldValue('companyName', v)}
                      />
                    </div>
                    <AsyncButton
                      type="button"
                      onClick={() => handleCompanyNameSearch?.()}
                    >
                      {t('common.search')}
                    </AsyncButton>
                  </div>
                  <NcrHint value={ncr?.transportUndertakingName} />
                </div>
              </>
            )}
            <Select
              id="companyCountry"
              label={t('forms.foreign_violation.companyCountry')}
              options={countriesWithEmpty}
              value={
                countriesWithEmpty.find(
                  (o) => o.value === values.companyCountryCode,
                ) ?? null
              }
              onChange={(val) => {
                const code =
                  val && !Array.isArray(val)
                    ? (val as { value: string }).value
                    : '';
                setFieldValue('companyCountryCode', code);
                setFieldValue('companyAddressLine2', '');
                setFieldValue('companyCity', '');
              }}
              disabled={readOnly}
            />
            {isCompanyEstonia ? (
              <Select
                id="companyAddressLine2"
                label={t('forms.foreign_violation.companyAddressLine2')}
                options={countyOptions}
                value={
                  countyOptions.find(
                    (o) => o.value === String(values.companyAddressLine2 ?? ''),
                  ) ?? null
                }
                onChange={(val) => {
                  const v =
                    val && !Array.isArray(val)
                      ? (val as { value: string }).value
                      : '';
                  setFieldValue('companyAddressLine2', v);
                  handleCompanyCountyChange?.();
                }}
                disabled={readOnly}
              />
            ) : !isCompanyEstonia ? (
              <TextField
                id="companyAddressLine2"
                label={t('forms.foreign_violation.companyAddressLine2')}
                value={String(values.companyAddressLine2 ?? '')}
                input={{ maxLength: 300 }}
                onChange={(v) => setFieldValue('companyAddressLine2', v)}
                disabled={readOnly}
              />
            ) : null}
            <TextField
              id="companyAddressLine1"
              label={t('forms.foreign_violation.companyAddressLine1')}
              value={(values.companyAddressLine1 as string) ?? ''}
              input={{ maxLength: 300 }}
              onChange={(v) => setFieldValue('companyAddressLine1', v)}
              disabled={readOnly}
            />
            {isCompanyEstonia ? (
              <Select
                id="companyCity"
                label={t('forms.foreign_violation.companyCity')}
                options={cityOptions}
                value={
                  cityOptions.find(
                    (o) => o.value === String(values.companyCity ?? ''),
                  ) ?? null
                }
                onChange={(val) =>
                  setFieldValue(
                    'companyCity',
                    val && !Array.isArray(val)
                      ? (val as { value: string }).value
                      : '',
                  )
                }
                disabled={readOnly || !values.companyAddressLine2}
              />
            ) : !isCompanyEstonia ? (
              <TextField
                id="companyCity"
                label={t('forms.foreign_violation.companyCity')}
                value={(values.companyCity as string) ?? ''}
                input={{ maxLength: 100 }}
                onChange={(v) => setFieldValue('companyCity', v)}
                disabled={readOnly}
              />
            ) : null}
            <TextField
              id="companyPostalCode"
              label={t('forms.foreign_violation.companyPostalCode')}
              value={(values.companyPostalCode as string) ?? ''}
              input={{ maxLength: 20 }}
              onChange={(v) => setFieldValue('companyPostalCode', v)}
              disabled={readOnly}
            />
          </div>
          {associatedPersonsLoading && (
            <div className="mt-1">
              <Text element="p">{t('common.loading')}</Text>
            </div>
          )}
          {values.companyName ? (
            <div className="mt-1">
              <Text element="p">
                {values.companyName as string}
                {' ('}
                {(values.carrierRegistryEmail as string)
                  ? (values.carrierRegistryEmail as string)
                  : t('forms.foreign_violation.carrierRegistryEmailMissing')}
                {')'}
              </Text>
            </div>
          ) : null}
          {!associatedPersonsLoading &&
            associatedPersons &&
            associatedPersons.length > 0 && (
              <div className="mt-1">
                <Text element="p">
                  <strong>{t('xroad.associatedPersons.title')}</strong>
                </Text>
                {associatedPersons
                  .filter((p) => !p.endDate)
                  .map((p, i) => (
                    <Text element="p" key={i}>
                      {p.firstName
                        ? `${p.firstName} ${p.nameOrBusinessName}`
                        : p.nameOrBusinessName}
                      {' — '}
                      {p.roleText}
                    </Text>
                  ))}
              </div>
            )}
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.driverBasicInfo')}
          </Heading>
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            <TextField
              id="driverFirstName"
              label={t('forms.foreign_violation.driverFirstName')}
              value={(values.driverFirstName as string) ?? ''}
              input={{ maxLength: 200 }}
              onChange={(v) => setFieldValue('driverFirstName', v)}
              disabled={readOnly}
            />
            <TextField
              id="driverLastName"
              label={t('forms.foreign_violation.driverLastName')}
              value={(values.driverLastName as string) ?? ''}
              input={{ maxLength: 200 }}
              onChange={(v) => setFieldValue('driverLastName', v)}
              disabled={readOnly}
            />
          </div>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.vehicleBasicInfo')}
          </Heading>
          {vehicleSearchError && (
            <div className="mb-1">
              <Alert
                type="danger"
                size="small"
                onClose={() => setVehicleSearchError?.(false)}
              >
                {t('common.noResults')}
              </Alert>
            </div>
          )}
          <div
            className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}
            style={{ alignItems: 'start' }}
          >
            <div>
              {readOnly ? (
                <TextField
                  id="vehicleRegNr"
                  label={t('forms.foreign_violation.vehicleRegNr')}
                  value={(values.vehicleRegNr as string) ?? ''}
                  disabled
                />
              ) : (
                <div className={styles['select-row']}>
                  <div className={styles['select-wrapper']}>
                    <TextField
                      id="vehicleRegNr"
                      label={t('forms.foreign_violation.vehicleRegNr')}
                      value={(values.vehicleRegNr as string) ?? ''}
                      input={{ maxLength: 20 }}
                      onChange={(v) =>
                        setFieldValue('vehicleRegNr', v.toUpperCase())
                      }
                    />
                  </div>
                  <AsyncButton
                    type="button"
                    onClick={() => handleVehicleSearch?.()}
                  >
                    {t('common.search')}
                  </AsyncButton>
                </div>
              )}
              <NcrHint value={ncr?.vehicleRegistrationNumber} />
            </div>
            <TextField
              id="vehicleMake"
              label={t('forms.foreign_violation.vehicleMake')}
              value={(values.vehicleMake as string) ?? ''}
              input={{ maxLength: 100 }}
              onChange={(v) => setFieldValue('vehicleMake', v)}
              disabled={readOnly}
            />
            <TextField
              id="vehicleModel"
              label={t('forms.foreign_violation.vehicleModel')}
              value={(values.vehicleModel as string) ?? ''}
              input={{ maxLength: 100 }}
              onChange={(v) => setFieldValue('vehicleModel', v)}
              disabled={readOnly}
            />
            <div>
              <Select
                id="vehicleCountry"
                label={t('forms.foreign_violation.vehicleCountry')}
                options={countriesWithEmpty}
                value={
                  countriesWithEmpty.find(
                    (o) => o.value === values.vehicleCountryCode,
                  ) ?? null
                }
                onChange={(val) =>
                  setFieldValue(
                    'vehicleCountryCode',
                    val && !Array.isArray(val)
                      ? (val as { value: string }).value
                      : '',
                  )
                }
                disabled={readOnly}
              />
              <NcrHint value={ncrCountry(ncr?.vehicleRegistrationCountry)} />
            </div>
            <TextField
              id="vehicleVin"
              label={t('forms.foreign_violation.vehicleVin')}
              value={(values.vehicleVin as string) ?? ''}
              input={{ maxLength: 17 }}
              onChange={(v) => setFieldValue('vehicleVin', v)}
              disabled={readOnly}
            />
            <div
              className={
                styles[isDesktop ? 'date-row-desktop-50' : 'date-row-mobile']
              }
            >
              <MaskedDateField
                id="vehicleFirstRegistration"
                label={t('forms.foreign_violation.vehicleFirstRegistration')}
                monthYearSelectType="grid"
                selected={
                  values.vehicleFirstRegistration
                    ? new Date(values.vehicleFirstRegistration as string)
                    : undefined
                }
                onSelect={(v) =>
                  setFieldValue('vehicleFirstRegistration', toIsoDate(v))
                }
                placeholder={t('common.dateFieldPlaceholder')}
                inputProps={readOnly ? { disabled: true } : undefined}
              />
            </div>
            <TextField
              id="vehicleBodyType"
              label={t('forms.foreign_violation.vehicleBodyType')}
              value={(values.vehicleBodyType as string) ?? ''}
              input={{ maxLength: 50 }}
              onChange={(v) => setFieldValue('vehicleBodyType', v)}
              disabled={readOnly}
            />
          </div>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.licenceCopyBasicInfo')}
          </Heading>
          {licenceCopyNumberError && (
            <div className="mb-1">
              <Alert
                type="danger"
                size="small"
                onClose={() => setLicenceCopyNumberError?.(null)}
              >
                {t(licenceCopyNumberError)}
              </Alert>
            </div>
          )}
          {!readOnly && mtrLicenceCopyNumber && (
            <MtrLicenceNotice
              mtrNumber={mtrLicenceCopyNumber}
              formNumber={values.licenceCopyNumber as string}
              ncrNumber={ncr?.communityLicenceNumber}
              onUse={() => setFieldValue('licenceCopyNumber', mtrLicenceCopyNumber)}
            />
          )}
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            <div>
              {readOnly ? (
                <TextField
                  id="licenceCopyNumber"
                  label={t('forms.foreign_violation.licenceCopyNumber')}
                  value={(values.licenceCopyNumber as string) ?? ''}
                  disabled
                />
              ) : (
                <div className={styles['select-row']}>
                  <div className={styles['select-wrapper']}>
                    <TextField
                      id="licenceCopyNumber"
                      label={t('forms.foreign_violation.licenceCopyNumber')}
                      value={(values.licenceCopyNumber as string) ?? ''}
                      input={{ maxLength: 100 }}
                      onChange={(v) => setFieldValue('licenceCopyNumber', v)}
                    />
                  </div>
                  <Button type="button" onClick={handleLicenceCopyNumberSearch}>
                    {t('common.search')}
                  </Button>
                </div>
              )}
              <NcrHint value={ncr?.communityLicenceNumber} />
              <NcrHint source="MTR" value={mtrLicenceCopyNumber} />
            </div>
          </div>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.violationDescriptionBasicInfo')}
          </Heading>
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            <Textarea
              id="violationDescription"
              label={t('forms.foreign_violation.violationDescription')}
              value={(values.violationDescription as string) ?? ''}
              placeholder={t(
                'forms.foreign_violation.violationDescriptionPlaceholder',
              )}
              onChange={(v) => setFieldValue('violationDescription', v)}
              className={styles['full-span']}
              disabled={readOnly}
            />
          </div>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.minorViolationsBasicInfo')}
          </Heading>
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            <div>
              <TextField
                id="minorViolationsCount"
                label={t('forms.foreign_violation.minorViolationsCount')}
                value={(values.minorViolationsCount as string) ?? ''}
                onChange={(v) => {
                  const numericValue = v.replace(/\D/g, '');
                  const parsedValue = parseInt(numericValue, 10) || 0;
                  setFieldValue('minorViolationsCount', String(parsedValue));
                }}
                input={{ maxLength: 3 }}
                disabled={readOnly}
              />
              <NcrMinorHint ncr={ncr} />
            </div>
          </div>
        </Card.Content>
      </Card>

      {violationCodes.length === 0 && (
        <Card className="mb-1">
          <Card.Content>
            <Heading element="h3" className="mb-1">
              {t('forms.foreign_violation.sanctionBasicInfo')}
            </Heading>
            <ChoiceGroup
              id="sanctionCode"
              name="sanctionCode"
              inputType="radio"
              label={
                <strong>{t('forms.foreign_violation.sanctionCode')}</strong>
              }
              value={
                readOnly
                  ? ((values.sanctionCode as string) ?? '')
                  : [values.sanctionCode as string]
              }
              required={!readOnly}
              items={sanctionOptions.map((opt) => ({
                id: `sanctionCode_${opt.value}`,
                label: t(opt.labelKey),
                value: opt.value,
                disabled: readOnly,
              }))}
              onChange={(val) => {
                if (!readOnly) {
                  setFieldValue(
                    'sanctionCode',
                    Array.isArray(val) ? val[0] : val,
                  );
                }
              }}
              className="mb-1"
            />
            {!readOnly && !showAdditionalSanctions && (
              <div className="mb-1">
                <Button
                  type="button"
                  visualType="secondary"
                  iconLeft="add"
                  onClick={() => setShowAdditionalSanctions(true)}
                >
                  {t('forms.foreign_violation.addSanction')}
                </Button>
              </div>
            )}
            {(showAdditionalSanctions ||
              ((values.additionalSanctionCodes as string[])?.length ?? 0) >
                0) && (
              <div className="mb-1">
                <ChoiceGroup
                  id="additionalSanctionCodes"
                  name="additionalSanctionCodes"
                  inputType="checkbox"
                  label={
                    <strong>
                      {t('forms.foreign_violation.additionalSanctions')}
                    </strong>
                  }
                  value={
                    Array.isArray(values.additionalSanctionCodes)
                      ? (values.additionalSanctionCodes as string[])
                      : []
                  }
                  items={sanctionOptions
                    .filter(
                      (opt) => opt.value !== (values.sanctionCode as string),
                    )
                    .map((opt) => ({
                      id: `additionalSanctionCode_${opt.value}`,
                      label: t(opt.labelKey),
                      value: opt.value,
                      disabled: readOnly,
                      ...(readOnly
                        ? {
                            defaultChecked:
                              (
                                values.additionalSanctionCodes as
                                  | string[]
                                  | undefined
                              )?.includes(opt.value) ?? false,
                          }
                        : {}),
                    }))}
                  onChange={(val) => {
                    if (!readOnly) {
                      setFieldValue('additionalSanctionCodes', val);
                    }
                  }}
                />
              </div>
            )}
            <div
              className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}
            >
              <Textarea
                id="sanctionNotes"
                label={t('forms.foreign_violation.sanctionNotes')}
                value={(values.sanctionNotes as string) ?? ''}
                placeholder={
                  readOnly ? undefined : t('common.enterNotesPlaceholder')
                }
                maxHeight="8rem"
                onChange={(v) => setFieldValue('sanctionNotes', v)}
                className={styles['full-span']}
                disabled={readOnly}
              />
            </div>
          </Card.Content>
        </Card>
      )}

      <Card className="mb-1">
        <Card.Content>
          <Accordion>
            <AccordionItem id="eu-violations" {...euViolationsAccordion}>
              <AccordionItemHeader
                title={
                  <Heading modifiers="h3" color="primary">
                    {t('forms.foreign_violation.euViolationsBasicInfo')}
                  </Heading>
                }
              />
              <AccordionItemContent>
                <NcrUnmatchedInfringements
                  infringements={ncrInfringements.rest}
                />
                {euViolationGroups.map((group) => {
                  const groupCodes = new Set(
                    group.items.map((item) => item.value),
                  );
                  const selectedInGroup = violationEntries.filter((v) =>
                    groupCodes.has(v.code),
                  );
                  // Vaatevaates (avalikustatud/kinnitatud) näidatakse ainult
                  // välisriigis avastatud rikkumisi; muutmisel on kõik nähtaval.
                  if (readOnly && selectedInGroup.length === 0) return null;
                  const visibleItems = readOnly
                    ? group.items.filter((item) =>
                        selectedInGroup.some((v) => v.code === item.value),
                      )
                    : group.items;
                  return (
                    <div key={group.id} className="mb-1">
                      <Text element="p" modifiers="bold">
                        {group.label}
                      </Text>
                      {/* Iga rikkumise andmed on kohe selle märkeruudu all, mitte grupi loendi lõpus. */}
                      <div
                        id={`euViolations_${group.id}`}
                        role="group"
                        aria-label={group.label}
                      >
                        {visibleItems.map((item) => {
                          const itemEntries = violationEntries.filter(
                            (v) => v.code === item.value,
                          );
                          return (
                            <div key={item.value} className="mb-05">
                              <Checkbox
                                id={`euViolation_${item.value}`}
                                name={`euViolations_${group.id}`}
                                value={item.value}
                                label={violationLabel(
                                  item.label,
                                  itemEntries[0],
                                )}
                                checked={itemEntries.length > 0}
                                disabled={readOnly}
                                onChange={(_, checked) => {
                                  if (readOnly) return;
                                  const others = violationEntries.filter(
                                    (v) => v.code !== item.value,
                                  );
                                  setFieldValue(
                                    'violations',
                                    checked
                                      ? [...others, { code: item.value }]
                                      : others,
                                  );
                                }}
                              />
                              {itemEntries.map((violation) => {
                                const index =
                                  violationEntries.indexOf(violation);
                                const infringement =
                                  ncrInfringements.matched[index];
                                // NCR-is võib sama kood olla mitu korda — igal kirjel oma id-d ja väärtused
                                const earlier = violationEntries
                                  .slice(0, index)
                                  .filter(
                                    (v) => v.code === violation.code,
                                  ).length;
                                const rowKey = earlier
                                  ? `${violation.code}_${earlier + 1}`
                                  : violation.code;
                                return (
                                  <div
                                    key={rowKey}
                                    className="mb-1"
                                    style={{ marginLeft: '1.5rem' }}
                                  >
                                    <NcrInfringementHint
                                      infringement={infringement}
                                    />
                                    <ChoiceGroup
                                      id={`violationSanction_${rowKey}`}
                                      name={`violationSanction_${rowKey}`}
                                      inputType="radio"
                                      label={t(
                                        'forms.foreign_violation.sanctionCode',
                                      )}
                                      value={
                                        readOnly
                                          ? (violation.sanctionCode ?? '')
                                          : [violation.sanctionCode ?? '']
                                      }
                                      required={!readOnly}
                                      items={sanctionOptions.map((opt) => ({
                                        id: `violationSanction_${rowKey}_${opt.value}`,
                                        label: t(opt.labelKey),
                                        value: opt.value,
                                        disabled: readOnly,
                                      }))}
                                      onChange={(val) => {
                                        if (readOnly) return;
                                        const newVal = Array.isArray(val)
                                          ? val[0]
                                          : val;
                                        setFieldValue(
                                          'violations',
                                          violationEntries.map((v) =>
                                            v === violation
                                              ? {
                                                  ...v,
                                                  sanctionCode: newVal,
                                                  // põhikaristus ei tohi korduda lisakaristusena
                                                  ...(v.additionalSanctionCodes && {
                                                    additionalSanctionCodes:
                                                      v.additionalSanctionCodes.filter(
                                                        (c) => c !== newVal,
                                                      ),
                                                  }),
                                                }
                                              : v,
                                          ),
                                        );
                                      }}
                                    />
                                    {((violation.additionalSanctionCodes
                                      ?.length ?? 0) > 0 ||
                                      (infringement?.penaltiesImposed?.length ??
                                        0) > 1) && (
                                      <ChoiceGroup
                                        id={`violationAdditionalSanctions_${rowKey}`}
                                        name={`violationAdditionalSanctions_${rowKey}`}
                                        inputType="checkbox"
                                        label={t(
                                          'forms.foreign_violation.additionalSanctions',
                                        )}
                                        value={
                                          violation.additionalSanctionCodes ??
                                          []
                                        }
                                        items={sanctionOptions
                                          .filter(
                                            (opt) =>
                                              opt.value !==
                                              violation.sanctionCode,
                                          )
                                          .map((opt) => ({
                                            id: `violationAdditionalSanction_${rowKey}_${opt.value}`,
                                            label: t(opt.labelKey),
                                            value: opt.value,
                                            disabled: readOnly,
                                          }))}
                                        onChange={(val) => {
                                          if (readOnly) return;
                                          const codes = (
                                            Array.isArray(val) ? val : [val]
                                          ).filter(
                                            (x): x is string =>
                                              typeof x === 'string',
                                          );
                                          setFieldValue(
                                            'violations',
                                            violationEntries.map((v) =>
                                              v === violation
                                                ? {
                                                    ...v,
                                                    additionalSanctionCodes:
                                                      codes,
                                                  }
                                                : v,
                                            ),
                                          );
                                        }}
                                      />
                                    )}
                                    <div className="mb-1">
                                      <NcrPenaltiesImposedHint
                                        infringement={infringement}
                                      />
                                    </div>
                                    <Textarea
                                      id={`violationSanctionNotes_${rowKey}`}
                                      label={t(
                                        'forms.foreign_violation.sanctionNotes',
                                      )}
                                      value={violation.sanctionNotes ?? ''}
                                      placeholder={
                                        readOnly
                                          ? undefined
                                          : t('common.enterNotesPlaceholder')
                                      }
                                      maxHeight="6rem"
                                      onChange={(v) =>
                                        setFieldValue(
                                          'violations',
                                          violationEntries.map((entry) =>
                                            entry === violation
                                              ? { ...entry, sanctionNotes: v }
                                              : entry,
                                          ),
                                        )
                                      }
                                      className="mb-1"
                                      disabled={readOnly}
                                    />
                                    <ChoiceGroup
                                      id={`violationMeasure_${rowKey}`}
                                      name={`violationMeasure_${rowKey}`}
                                      inputType="checkbox"
                                      label={t(
                                        'forms.foreign_violation.recommendedMeasureCode',
                                      )}
                                      value={effectiveRecommendedMeasures(
                                        violation,
                                      )}
                                      items={recommendedMeasureOptions.map(
                                        (opt) => ({
                                          id: `violationMeasure_${rowKey}_${opt.value}`,
                                          label: t(opt.labelKey),
                                          value: opt.value,
                                          disabled: readOnly,
                                        }),
                                      )}
                                      onChange={(val) => {
                                        if (readOnly) return;
                                        const next = (
                                          Array.isArray(val) ? val : [val]
                                        ).filter(
                                          (x): x is string =>
                                            typeof x === 'string',
                                        );
                                        const current =
                                          effectiveRecommendedMeasures(
                                            violation,
                                          );
                                        const added = next.filter(
                                          (x) => !current.includes(x),
                                        );
                                        const newVal =
                                          added[added.length - 1] ??
                                          next[next.length - 1] ??
                                          'PUUDUVAD';
                                        setFieldValue(
                                          'violations',
                                          violationEntries.map((v) =>
                                            v === violation
                                              ? {
                                                  ...v,
                                                  recommendedMeasureCode:
                                                    newVal,
                                                }
                                              : v,
                                          ),
                                        );
                                      }}
                                    />
                                    <NcrPenaltiesRequestedHint
                                      infringement={infringement}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </AccordionItemContent>
            </AccordionItem>
          </Accordion>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          {violationCodes.length === 0 && (
            <>
              <ChoiceGroup
                id="recommendedMeasureCode"
                name="recommendedMeasureCode"
                inputType="radio"
                label={
                  <strong>
                    {t('forms.foreign_violation.recommendedMeasureCode')}
                  </strong>
                }
                value={
                  readOnly
                    ? ((values.recommendedMeasureCode as string) ?? '')
                    : [values.recommendedMeasureCode as string]
                }
                required={!readOnly}
                items={recommendedMeasureOptions.map((opt) => ({
                  id: `recommendedMeasureCode_${opt.value}`,
                  label: t(opt.labelKey),
                  value: opt.value,
                  disabled: readOnly,
                }))}
                onChange={(val) => {
                  if (!readOnly) {
                    setFieldValue(
                      'recommendedMeasureCode',
                      Array.isArray(val) ? val[0] : val,
                    );
                  }
                }}
                className="mb-1"
              />
              {(values.recommendedMeasureCode as string) === 'MUU' && (
                <div
                  className={`${isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'} mb-1`}
                >
                  <TextField
                    id="recommendedMeasureNotes"
                    label={t('forms.foreign_violation.recommendedMeasureNotes')}
                    value={(values.recommendedMeasureNotes as string) ?? ''}
                    onChange={(v) =>
                      setFieldValue('recommendedMeasureNotes', v)
                    }
                    className={styles['full-span']}
                    disabled={readOnly}
                  />
                </div>
              )}
            </>
          )}
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            <Textarea
              id="recommendedMeasureGeneralNotes"
              label={t(
                'forms.foreign_violation.recommendedMeasureGeneralNotes',
              )}
              value={
                (values.notes as string) ??
                (values.recommendedMeasureGeneralNotes as string) ??
                ''
              }
              placeholder={
                readOnly ? undefined : t('common.enterNotesPlaceholder')
              }
              maxHeight="8rem"
              onChange={(v) => setFieldValue('notes', v)}
              className={styles['full-span']}
              disabled={readOnly}
            />
          </div>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.dataEntryDateBasicInfo')}
          </Heading>
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            <div
              className={
                styles[isDesktop ? 'date-row-desktop-50' : 'date-row-mobile']
              }
            >
              <MaskedDateField
                id="dataEntryDate"
                label={t('forms.foreign_violation.dataEntryDate')}
                monthYearSelectType="grid"
                selected={
                  values.dataEntryDate
                    ? new Date(values.dataEntryDate as string)
                    : undefined
                }
                onSelect={(v) => setFieldValue('dataEntryDate', toIsoDate(v))}
                placeholder={t('common.dateFieldPlaceholder')}
                required={!readOnly}
                inputProps={
                  readOnly
                    ? { disabled: true }
                    : !readOnly && touched.dataEntryDate && errors.dataEntryDate
                      ? {
                          helper: {
                            text: errors.dataEntryDate as string,
                            type: 'error' as const,
                          },
                        }
                      : undefined
                }
              />
            </div>
          </div>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.inspectorBasicInfo')}
          </Heading>
          <div className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}>
            <TextField
              id="inspectorFirstName"
              label={t('forms.foreign_violation.inspectorFirstName')}
              value={(values.inspectorFirstName as string) ?? ''}
              required={!readOnly}
              onChange={(v) => setFieldValue('inspectorFirstName', v)}
              disabled={readOnly}
              {...(!readOnly &&
              touched.inspectorFirstName &&
              errors.inspectorFirstName
                ? {
                    helper: {
                      text: errors.inspectorFirstName as string,
                      type: 'error' as const,
                    },
                  }
                : {})}
            />
            <TextField
              id="inspectorLastName"
              label={t('forms.foreign_violation.inspectorLastName')}
              value={(values.inspectorLastName as string) ?? ''}
              required={!readOnly}
              onChange={(v) => setFieldValue('inspectorLastName', v)}
              disabled={readOnly}
              {...(!readOnly &&
              touched.inspectorLastName &&
              errors.inspectorLastName
                ? {
                    helper: {
                      text: errors.inspectorLastName as string,
                      type: 'error' as const,
                    },
                  }
                : {})}
            />
            <Select
              id="inspectorOrganisation"
              label={t('forms.foreign_violation.inspectorOrganisation')}
              options={orgOptions}
              value={
                orgOptions.find(
                  (o) => o.value === String(values.inspectorOrganisationId),
                ) ?? null
              }
              onChange={handleOrgChange ?? (() => {})}
              required={!readOnly}
              disabled={readOnly}
              {...(!readOnly &&
              touched.inspectorOrganisationId &&
              errors.inspectorOrganisationId
                ? {
                    helper: {
                      text: errors.inspectorOrganisationId as string,
                      type: 'error' as const,
                    },
                  }
                : {})}
            />
            <Select
              id="inspectorUnit"
              label={t('forms.foreign_violation.inspectorUnit')}
              options={[
                { value: '', label: '—' },
                ...structureUnits.map((opt) => ({
                  label: opt.name,
                  value: opt.code,
                })),
              ]}
              value={
                [
                  { value: '', label: '—' },
                  ...structureUnits.map((opt) => ({
                    label: opt.name,
                    value: opt.code,
                  })),
                ].find(
                  (o) => o.value === ((values.inspectorUnit as string) ?? ''),
                ) ?? null
              }
              onChange={handleStructuralUnitChange ?? (() => {})}
              disabled={readOnly}
            />
            <TextField
              id="inspectorProfession"
              label={t('forms.foreign_violation.inspectorProfession')}
              value={(values.inspectorProfession as string) ?? ''}
              onChange={(v) => setFieldValue('inspectorProfession', v)}
              disabled={readOnly}
            />
          </div>
        </Card.Content>
      </Card>

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.foreign_violation.notifications.title')}
          </Heading>
          <Text element="p" className="mb-1">
            {t('forms.foreign_violation.notifications.hint')}
          </Text>
          <ChoiceGroup
            id="vrNotificationCheckboxes"
            name="vrNotificationCheckboxes"
            inputType="checkbox"
            label=""
            value={[
              ...(values.foreignAuthorityProposal
                ? ['foreignAuthorityProposal']
                : []),
              ...(values.notifyCarrier ? ['notifyCarrier'] : []),
            ]}
            items={[
              {
                id: 'foreignAuthorityProposal',
                label: t(
                  'forms.foreign_violation.notifications.foreignProposal',
                ),
                value: 'foreignAuthorityProposal',
                disabled: readOnly || Boolean(values.foreignAuthorityProposal),
              },
              ...(canNotifyCarrier
                ? [
                    {
                      id: 'notifyCarrier',
                      label: t(
                        'forms.foreign_violation.notifications.notifyCarrier',
                      ),
                      value: 'notifyCarrier',
                      disabled: readOnly,
                    },
                  ]
                : []),
            ]}
            onChange={(val) => {
              if (!readOnly) {
                const vals = Array.isArray(val) ? val : [val];
                if (!values.foreignAuthorityProposal) {
                  // Eraldi "Teavita tööinspektorit" linnukest pole — ettepaneku
                  // märkimine ise tellib tööinspektori teavituse (backend
                  // saadab selle avalikustamisel).
                  const proposal = vals.includes('foreignAuthorityProposal');
                  setFieldValue('foreignAuthorityProposal', proposal);
                  setFieldValue('notifyLaborInspector', proposal);
                }
                // Backend (publish.yml) saadab teavituse avalikustamisel ja
                // võtab linnukese pärast saatmist maha; muudatuse korral
                // märgitakse see uuesti. Ajalugu: notifications.outbound_log.
                if (canNotifyCarrier) {
                  setFieldValue(
                    'notifyCarrier',
                    vals.includes('notifyCarrier'),
                  );
                }
              }
            }}
          />
          {((
            values.notificationHistory as NotificationHistoryEntry[] | undefined
          )?.length ?? 0) > 0 && (
            <div className="mt-1">
              <Text element="p" modifiers="bold">
                {t('forms.foreign_violation.notifications.historyTitle')}
              </Text>
              {(
                values.notificationHistory as
                  | NotificationHistoryEntry[]
                  | undefined
              )?.map((entry, i) => (
                <Text element="p" key={i}>
                  {t(
                    entry.type === 'carrier_violation'
                      ? 'forms.foreign_violation.notifications.notifyCarrier'
                      : 'forms.foreign_violation.notifications.notifyLaborInspector',
                  )}
                  {' — '}
                  {entry.sentAt}
                  {' ('}
                  {entry.recipientAddress || entry.status}
                  {')'}
                </Text>
              ))}
            </div>
          )}
        </Card.Content>
      </Card>

      {showAdminSection && (
        <Card className="mb-1">
          <Card.Content>
            <Heading element="h3" className="mb-1">
              {t('forms.admin_procedure_form')}
            </Heading>
            <div
              className={isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'}
            >
              <div
                className={
                  styles[isDesktop ? 'date-row-desktop-50' : 'date-row-mobile']
                }
              >
                <MaskedDateField
                  id="klimClarificationDate"
                  label={t('forms.foreign_violation.adminProc.klimDate')}
                  monthYearSelectType="grid"
                  selected={
                    values.klimClarificationDate
                      ? new Date(values.klimClarificationDate as string)
                      : undefined
                  }
                  onSelect={(v) =>
                    setFieldValue('klimClarificationDate', toIsoDate(v))
                  }
                  placeholder={t('common.dateFieldPlaceholder')}
                  inputProps={readOnly ? { disabled: true } : undefined}
                />
              </div>
              <div
                className={
                  styles[isDesktop ? 'date-row-desktop-50' : 'date-row-mobile']
                }
              >
                <MaskedDateField
                  id="carrierExplanationDate"
                  label={t('forms.foreign_violation.adminProc.carrierDate')}
                  monthYearSelectType="grid"
                  selected={
                    values.carrierExplanationDate
                      ? new Date(values.carrierExplanationDate as string)
                      : undefined
                  }
                  onSelect={(v) =>
                    setFieldValue('carrierExplanationDate', toIsoDate(v))
                  }
                  placeholder={t('common.dateFieldPlaceholder')}
                  inputProps={readOnly ? { disabled: true } : undefined}
                />
              </div>
              <div
                className={
                  styles[isDesktop ? 'date-row-desktop-50' : 'date-row-mobile']
                }
              >
                <MaskedDateField
                  id="penaltyValidUntil"
                  label={t('forms.foreign_violation.adminProc.penaltyUntil')}
                  monthYearSelectType="grid"
                  selected={
                    values.penaltyValidUntil
                      ? new Date(values.penaltyValidUntil as string)
                      : undefined
                  }
                  onSelect={(v) =>
                    setFieldValue('penaltyValidUntil', toIsoDate(v))
                  }
                  placeholder={t('common.dateFieldPlaceholder')}
                  inputProps={readOnly ? { disabled: true } : undefined}
                />
              </div>
              <div
                className={
                  styles[isDesktop ? 'date-row-desktop-50' : 'date-row-mobile']
                }
              >
                <MaskedDateField
                  id="akvkNextMeetingDate"
                  label={t('forms.foreign_violation.adminProc.akvkDate')}
                  monthYearSelectType="grid"
                  selected={
                    values.akvkNextMeetingDate
                      ? new Date(values.akvkNextMeetingDate as string)
                      : undefined
                  }
                  onSelect={(v) =>
                    setFieldValue('akvkNextMeetingDate', toIsoDate(v))
                  }
                  placeholder={t('common.dateFieldPlaceholder')}
                  inputProps={readOnly ? { disabled: true } : undefined}
                />
              </div>
              <div
                className={
                  styles[isDesktop ? 'date-row-desktop-50' : 'date-row-mobile']
                }
              >
                <MaskedDateField
                  id="commissionLastDecisionDate"
                  label={t('forms.foreign_violation.adminProc.commissionDate')}
                  monthYearSelectType="grid"
                  selected={
                    values.commissionLastDecisionDate
                      ? new Date(values.commissionLastDecisionDate as string)
                      : undefined
                  }
                  onSelect={(v) =>
                    setFieldValue('commissionLastDecisionDate', toIsoDate(v))
                  }
                  placeholder={t('common.dateFieldPlaceholder')}
                  inputProps={readOnly ? { disabled: true } : undefined}
                />
              </div>
              <Textarea
                id="adminProcedureDecision"
                label={t('forms.foreign_violation.adminProc.decision')}
                value={(values.adminProcedureDecision as string) ?? ''}
                placeholder={
                  readOnly ? undefined : t('common.enterNotesPlaceholder')
                }
                maxHeight="8rem"
                onChange={(v) => setFieldValue('adminProcedureDecision', v)}
                className={styles['full-span']}
                disabled={readOnly}
              />
            </div>
            <ChoiceGroup
              id="adminProcCheckboxes"
              name="adminProcCheckboxes"
              inputType="checkbox"
              label=""
              value={
                values.penaltyExpiredOrProcessed
                  ? ['penaltyExpiredOrProcessed']
                  : []
              }
              items={[
                {
                  id: 'penaltyExpiredOrProcessed',
                  label: t('forms.foreign_violation.adminProc.expired'),
                  value: 'penaltyExpiredOrProcessed',
                  disabled: readOnly,
                },
              ]}
              onChange={(val) => {
                if (!readOnly) {
                  const vals = Array.isArray(val) ? val : [val];
                  setFieldValue(
                    'penaltyExpiredOrProcessed',
                    vals.includes('penaltyExpiredOrProcessed'),
                  );
                }
              }}
            />
          </Card.Content>
        </Card>
      )}

      <Card className="mb-1">
        <Card.Content>
          <Heading element="h3" className="mb-1">
            {t('forms.shared.files.label')}
          </Heading>
          <FileUploadBlock
            formPath="foreign-violation-form"
            formNumber={values.formNumber as string | undefined}
            label={t('forms.foreign_violation.filesUpload')}
            disabled={readOnly}
          />
        </Card.Content>
      </Card>
    </div>
  );
}

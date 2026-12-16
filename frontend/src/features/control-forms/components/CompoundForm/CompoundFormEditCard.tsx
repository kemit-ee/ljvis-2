import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Card,
  Heading,
  Text,
  Select,
  Alert,
  ChoiceGroup,
  Checkbox,
  Tooltip,
  InfoButton,
} from '@tedi-design-system/react/tedi';
import type { FormikProps } from 'formik';
import type { Trailer, Driver } from '../../types';
import { BREAKPOINTS, OTHER, ROAD } from '../../../../constants/constants';
import { RoadOtherFields } from './RoadOtherFields';
import { useClassifiers } from '../../../classifiers/ClassifierProvider';
import { vehicleCategoryColWidth } from './vehicleCategoryLayout';
import styles from '../../pages/compound-form/CompoundFormPage.module.css';
import { FormVersionsTable } from '../FormVersionsTable/FormVersionsTable';
import { FormPrintButton } from '../FormPrintButton/FormPrintButton';
import { emptyTrailer, emptyDriver } from '../../pages/compound-form/useCompoundForm';
import type { FormAuthority } from '../../pages/drive-rest-form/useDriveRestForm';
import type { XRoadCompany } from '../../../xroad/types';
import { CompanyPickerModal } from '../CompanyPickerModal';
import { toIsoDate } from '../../../../hooks/dateUtils';
import { MaskedDateField } from '../shared/MaskedDateField';
import { MaskedTimeField } from '../shared/MaskedTimeField';
import React from 'react';
import { AsyncButton } from '../../../../shared/components/AsyncButton.tsx';
import { TextField } from '../../../../shared/components/TextField';
import { Textarea } from '../../../../shared/components/Textarea';
import { WithRelatedDriverCards } from '../RelatedDriverCards/RelatedDriverCards';

interface CompoundFormValues {
  id: string;
  version: number;
  formNumber: string;
  controlCountryCode: string;
  address: string;
  road: string;
  roadOther: string;
  kilometer: string;
  county: string;
  city: string;
  controlDate: string;
  controlTime: string;
  road_type: string;
  vehicleRegNr: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleCountryCode: string;
  vehicleVin: string;
  vehicleFirstRegistration: string;
  vehicleBodyType: string;
  vehicleCategoryCode: string;
  vehicleCategoryOther: string;
  vehicleMileage: string;
  roadTaxStatus: string;
  roadTaxNotes: string;
  trailers: Trailer[];
  companyRegCode: string;
  companyName: string;
  companyCountryCode: string;
  companyCounty: string;
  companyCity: string;
  companyAddressLine1: string;
  companyPostalCode: string;
  companyOwnerFirstName: string;
  companyOwnerLastName: string;
  companyActivityLicenceCopyNumber: string;
  drivers: Driver[];
  driverNotApplicable: boolean;
  inspectorFirstName: string;
  inspectorLastName: string;
  inspectorOrganisationId: string;
  inspectorUnit: string;
  inspectorProfession: string;
}

interface TrailerTouched {
  regNr?: boolean;
  countryCode?: boolean;
  categoryCode?: boolean;
  categoryOther?: boolean;
}

interface TrailerErrors {
  regNr?: string;
  countryCode?: string;
  categoryCode?: string;
  categoryOther?: string;
}

interface DriverErrors {
  firstName?: string;
  lastName?: string;
  personalCodeForeign?: string;
  personalCodeEe?: string;
  birthDate?: string;
}

interface DriverTouched {
  firstName?: boolean;
  lastName?: boolean;
  personalCodeForeign?: boolean;
  personalCodeEe?: boolean;
  birthDate?: boolean;
}

interface CompoundFormEditCardProps {
  formik: FormikProps<CompoundFormValues>;
  isDesktop: boolean;
  /** Vormi tegelik laius px-des (kitseneb, kui andmevormi vahekaardid on lahti). */
  containerWidth?: number;
  orgOptions: { label: string; value: string }[];
  structureUnits: { code: string; name: string }[];
  roads: { code: string; name: string }[];
  trailerCategories: { code: string; name: string }[];
  vehicleCategories: { code: string; name: string }[];
  counties: { id: number; name: string }[];
  citiesParishes: { id: number; name: string }[];
  companyCitiesParishes: { id: number; name: string }[];
  canConfirm: boolean;
  canDelete: boolean;
  companySearchError: boolean;
  setCompanySearchError: (v: boolean) => void;
  vehicleSearchError: boolean;
  setVehicleSearchError: (v: boolean) => void;
  trailerSearchError: number | null;
  setTrailerSearchError: (v: number | null) => void;
  mtrSearchError: string | null;
  setMtrSearchError: (v: string | null) => void;
  driverSearchError?: number | null;
  setDriverSearchError?: (v: number | null) => void;
  driverSearchNotFound?: number | null;
  setDriverSearchNotFound?: (v: number | null) => void;
  driverSearchLoading?: number | null;
  handleDriverPersonSearch?: (index: number) => void;
  /** TRAM kontrollkaardil kuvatakse „Ei ole asjakohane" märkeruut (P6). */
  authority?: FormAuthority;
  /** Salvestatud koondvormi võti; jäetakse seotud kaartide nimekirjast välja. */
  savedFormId?: string;
  handleOrgChange: (
    val:
      | { value: string; label: string | React.ReactNode }
      | readonly { value: string; label: string | React.ReactNode }[]
      | null,
  ) => void;
  handleStructuralUnitChange: (
    val:
      | { value: string; label: string | React.ReactNode }
      | readonly { value: string; label: string | React.ReactNode }[]
      | null,
  ) => void;
  handleCountyChange: (countyId?: number) => void;
  handleCompanyCountyChange: (countyId?: number) => void;
  handleCompanySearch: () => void;
  handleCompanyNameSearch?: () => void;
  companyPickerResults?: XRoadCompany[];
  onCompanyPicked?: (company: XRoadCompany) => void;
  closeCompanyPicker?: () => void;
  handleVehicleSearch: () => void;
  handleTrailerSearch: (index: number) => void;
  handleMtrSearch: () => void;
  onCancel: () => void;
  onConfirm: () => void;
  onDelete: () => void;
  formType: string;
  versionsRefreshKey?: number;
  printEndpoint?: string;
  trailerFormRegNrs?: (string | null)[];
  onAddTrailerControlForm?: (index: number) => void;
  onEditTrailerControlForm?: (index: number) => void;
  onRemoveTrailer?: (index: number) => void;
  /** Meeskonnaliikme kontrollvorm on olemas (avatud vahekaart) — blokeerib meeskonnaliikme eemaldamise. */
  teammateFormExists?: boolean;
  onAddTeammateControlForm?: () => void;
  onEditTeammateControlForm?: () => void;
  onRemoveTeammate?: () => void;
}

export function CompoundFormEditCard({
  formik,
  isDesktop,
  containerWidth,
  orgOptions,
  structureUnits,
  roads,
  trailerCategories,
  vehicleCategories,
  counties,
  citiesParishes,
  companyCitiesParishes,
  companySearchError,
  setCompanySearchError,
  vehicleSearchError,
  setVehicleSearchError,
  trailerSearchError,
  setTrailerSearchError,
  mtrSearchError,
  setMtrSearchError,
  driverSearchError = null,
  setDriverSearchError = () => {},
  driverSearchNotFound = null,
  setDriverSearchNotFound = () => {},
  driverSearchLoading = null,
  handleDriverPersonSearch = () => {},
  authority = 'PPA',
  savedFormId = '',
  handleOrgChange,
  handleStructuralUnitChange,
  handleCountyChange,
  handleCompanyCountyChange,
  handleCompanySearch,
  handleCompanyNameSearch,
  companyPickerResults,
  onCompanyPicked,
  closeCompanyPicker,
  handleVehicleSearch,
  handleTrailerSearch,
  handleMtrSearch,
  formType,
  versionsRefreshKey,
  printEndpoint = '/v1/control-forms/compound-form/read/print',
  trailerFormRegNrs,
  onAddTrailerControlForm,
  onEditTrailerControlForm,
  onRemoveTrailer,
  teammateFormExists = false,
  onAddTeammateControlForm,
  onEditTeammateControlForm,
  onRemoveTeammate,
}: CompoundFormEditCardProps) {
  const { t } = useTranslation();
  const { getByCode } = useClassifiers();

  const countries = useMemo(
    () =>
      getByCode('COUNTRY')
        .filter((c) => c.isValid !== false)
        .map((c) => ({ value: c.code, label: c.name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [getByCode],
  );

  const gridClass =
    styles[isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'];

  // Raadionupu grupid mahuvad ühte ritta ainult siis, kui vorm on piisavalt lai.
  // Lisaks mobiilile tuleb arvestada, et avatud andmevormi vahekaardid
  // kitsendavad vormi ka töölaual (containerWidth).
  const radioRowsFit =
    isDesktop &&
    (containerWidth === undefined || containerWidth >= BREAKPOINTS.DESKTOP);

  // Välisriigi ettevõtte puhul ei kohaldu Eesti EHAK-klassifikaator —
  // maakond/linn-vald sisestatakse vabatekstina.
  const isCompanyForeign = formik.values.companyCountryCode !== 'EE';

  return (
    <Card className="mb-1">
      <Card.Content>
        <form onSubmit={formik.handleSubmit}>
          <div className="mb-1">
            <div className="page-header-title">
              <Heading element="h1">
                {(formik.values.formNumber ?? '').split('/')[0]}
              </Heading>
              {!formik.values.id && formType === 'tram-card' && (
                <Heading element="h1">{t('forms.tram_driver_form')}</Heading>
              )}
            </div>
          </div>

          <div className="p-0">
            {/* Kontrolli koht */}
            <Card className="mb-1">
              <Card.Content>
                <Heading element="h3" className="mb-1">
                  {t('forms.compound.controlPlaceBasicInfo')}
                </Heading>
                {formik.touched.address &&
                  formik.errors.address &&
                  !formik.values.address &&
                  !formik.values.road && (
                    <Alert
                      type="danger"
                      size="small"
                      className="mb-1"
                      icon="error"
                    >
                      {t('forms.compound.addressOrRoadRequired')}
                    </Alert>
                  )}
                <div className={gridClass}>
                  <TextField
                    id="address"
                    label={t('forms.compound.address')}
                    value={formik.values.address}
                    input={{ maxLength: 300 }}
                    onChange={(v) => {
                      formik.setFieldValue('address', v);
                      if (v) {
                        formik.setFieldValue('road', '');
                        formik.setFieldValue('roadOther', '');
                        formik.setFieldValue('kilometer', '');
                        formik.setFieldValue('road_type', ROAD.LOCAL);
                      }
                    }}
                    {...(formik.touched.address && formik.errors.address
                      ? {
                          helper: {
                            text: formik.errors.address as string,
                            type: 'error' as const,
                          },
                        }
                      : {})}
                  />
                  <Select
                    id="road"
                    label={t('forms.compound.road')}
                    options={[
                      { value: '', label: '—' },
                      ...roads.map((r) => ({
                        value: r.code,
                        label: r.name,
                      })),
                    ]}
                    value={
                      [
                        { value: '', label: '—' },
                        ...roads.map((r) => ({ value: r.code, label: r.name })),
                      ].find((o) => o.value === formik.values.road) ?? null
                    }
                    onChange={(val) => {
                      const roadValue =
                        val && !Array.isArray(val)
                          ? (val as { value: string }).value
                          : '';
                      formik.setFieldValue('road', roadValue);
                      if (!roadValue) {
                        formik.setFieldValue('kilometer', '');
                        formik.setFieldValue('roadOther', '');
                      } else if (roadValue) {
                        formik.setFieldValue('road_type', ROAD.NATIONAL);
                        if (roadValue !== OTHER.ROAD) {
                          formik.setFieldValue('address', '');
                        }
                      }
                    }}
                    {...(formik.touched.road && formik.errors.road
                      ? {
                          helper: {
                            text: formik.errors.road as string,
                            type: 'error' as const,
                          },
                        }
                      : {})}
                  />
                  <TextField
                    id="kilometer"
                    label={t('forms.compound.kilometer')}
                    value={formik.values.kilometer}
                    onChange={(v) => {
                      const numericValue = v.replace(/\D/g, '');
                      const parsedValue = parseInt(numericValue, 10) || 0;
                      formik.setFieldValue('kilometer', String(parsedValue));
                    }}
                    input={{ maxLength: 3 }}
                    required={!!formik.values.road}
                    {...(formik.touched.kilometer && formik.errors.kilometer
                      ? {
                          helper: {
                            text: formik.errors.kilometer as string,
                            type: 'error' as const,
                          },
                        }
                      : {})}
                  />
                  {formik.values.road === OTHER.ROAD ? (
                    <RoadOtherFields
                      value={formik.values.roadOther}
                      onChange={(v) => formik.setFieldValue('roadOther', v)}
                    />
                  ) : (
                    <div />
                  )}
                  <div
                    className={
                      styles[
                        isDesktop ? 'three-col-desktop' : 'three-col-mobile'
                      ]
                    }
                  >
                    <TextField
                      id="controlCountryCode"
                      label={t('forms.foreign_violation.control_country_code')}
                      value={t('countries.EE')}
                      disabled
                      onChange={() => undefined}
                    />
                    <Select
                      id="county"
                      label={t('forms.foreign_violation.county')}
                      options={counties.map((c) => ({
                        value: String(c.id),
                        label: c.name,
                      }))}
                      value={
                        counties
                          .map((c) => ({ value: String(c.id), label: c.name }))
                          .find((o) => o.value === formik.values.county) ?? null
                      }
                      onChange={(val) => {
                        const v =
                          val && !Array.isArray(val)
                            ? (val as { value: string }).value
                            : '';
                        formik.setFieldValue('county', v);
                        formik.setFieldValue('city', '');
                        handleCountyChange(v ? Number(v) : undefined);
                      }}
                      required={formik.values.controlCountryCode === 'EE'}
                      disabled={formik.values.controlCountryCode !== 'EE'}
                      {...(formik.touched.county && formik.errors.county
                        ? {
                            helper: {
                              text: formik.errors.county as string,
                              type: 'error' as const,
                            },
                          }
                        : {})}
                    />
                    <Select
                      id="city"
                      label={t('forms.foreign_violation.city')}
                      options={citiesParishes.map((c) => ({
                        value: String(c.id),
                        label: c.name,
                      }))}
                      value={
                        citiesParishes
                          .map((c) => ({ value: String(c.id), label: c.name }))
                          .find((o) => o.value === formik.values.city) ?? null
                      }
                      onChange={(val) =>
                        formik.setFieldValue(
                          'city',
                          val && !Array.isArray(val)
                            ? (val as { value: string }).value
                            : '',
                        )
                      }
                      disabled={!formik.values.county}
                    />
                  </div>
                  <Text id="road_type">
                    Tee liik: {formik.values.road_type}
                  </Text>
                </div>
              </Card.Content>
            </Card>

            {/* Kontrolli aeg */}
            <Card className="mb-1">
              <Card.Content>
                <Heading element="h3" className="mb-1">
                  {t('forms.compound.controlTimeBasicInfo')}
                </Heading>
                <div className={gridClass} style={{ alignItems: 'start' }}>
                  <div
                    className={
                      styles[isDesktop ? 'date-row-desktop' : 'date-row-mobile']
                    }
                  >
                    <MaskedDateField
                      id="controlDate"
                      label={t('forms.compound.controlDate')}
                      monthYearSelectType="grid"
                      disableFuture
                      selected={
                        formik.values.controlDate
                          ? new Date(formik.values.controlDate)
                          : undefined
                      }
                      onSelect={(v) =>
                        formik.setFieldValue('controlDate', toIsoDate(v))
                      }
                      placeholder={t('common.dateFieldPlaceholder')}
                      required
                      inputProps={
                        formik.touched.controlDate && formik.errors.controlDate
                          ? {
                              helper: {
                                text: formik.errors.controlDate as string,
                                type: 'error' as const,
                              },
                            }
                          : undefined
                      }
                    />
                    <MaskedTimeField
                      id="controlTime"
                      label={t('forms.compound.controlTime')}
                      value={
                        formik.values.controlTime?.slice(0, 5) ?? undefined
                      }
                      onChange={(v) =>
                        formik.setFieldValue(
                          'controlTime',
                          v ? (v.length === 5 ? `${v}:00` : v) : '',
                        )
                      }
                      placeholder={t('common.timeFieldPlaceholder')}
                      required
                      inputProps={
                        formik.touched.controlTime && formik.errors.controlTime
                          ? {
                              helper: {
                                text: formik.errors.controlTime as string,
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

            {/* Mootorsõiduk */}
            <Card className="mb-1">
              <Card.Content>
                <Heading element="h3" className="mb-1">
                  {t('forms.compound.vehicleBasicInfo')}
                </Heading>
                {vehicleSearchError && (
                  <div className="mb-1">
                    <Alert
                      type="danger"
                      size="small"
                      onClose={() => setVehicleSearchError(false)}
                    >
                      {t('common.noResults')}
                    </Alert>
                  </div>
                )}
                <div className={gridClass} style={{ alignItems: 'start' }}>
                  <div className={styles['select-row']}>
                    <div className={styles['select-wrapper']}>
                      <TextField
                        id="vehicleRegNr"
                        label={t('forms.compound.vehicleRegNr')}
                        value={formik.values.vehicleRegNr}
                        input={{ maxLength: 20 }}
                        onChange={(v) =>
                          formik.setFieldValue('vehicleRegNr', v.toUpperCase())
                        }
                        required
                        {...(formik.touched.vehicleRegNr &&
                        formik.errors.vehicleRegNr
                          ? {
                              helper: {
                                text: formik.errors.vehicleRegNr as string,
                                type: 'error' as const,
                              },
                            }
                          : {})}
                      />
                    </div>
                    <AsyncButton type="button" onClick={handleVehicleSearch}>
                      {t('forms.compound.searchTrafficRegister')}
                    </AsyncButton>
                  </div>
                  <div />
                  <TextField
                    id="vehicleMake"
                    label={t('forms.compound.vehicleMake')}
                    value={formik.values.vehicleMake}
                    input={{ maxLength: 100 }}
                    onChange={(v) => formik.setFieldValue('vehicleMake', v)}
                  />
                  <TextField
                    id="vehicleModel"
                    label={t('forms.compound.vehicleModel')}
                    value={formik.values.vehicleModel}
                    input={{ maxLength: 100 }}
                    onChange={(v) => formik.setFieldValue('vehicleModel', v)}
                  />
                  <TextField
                    id="vehicleVin"
                    label={t('forms.compound.vehicleVin')}
                    value={formik.values.vehicleVin}
                    input={{ maxLength: 17 }}
                    onChange={(v) => formik.setFieldValue('vehicleVin', v)}
                  />
                  <Select
                    id="vehicleCountryCode"
                    label={t('forms.compound.vehicleCountry')}
                    options={countries}
                    value={
                      countries.find(
                        (o) => o.value === formik.values.vehicleCountryCode,
                      ) ?? null
                    }
                    onChange={(val) =>
                      formik.setFieldValue(
                        'vehicleCountryCode',
                        val && !Array.isArray(val)
                          ? (val as { value: string }).value
                          : '',
                      )
                    }
                    required
                    {...(formik.touched.vehicleCountryCode &&
                    formik.errors.vehicleCountryCode
                      ? {
                          helper: {
                            text: formik.errors.vehicleCountryCode as string,
                            type: 'error' as const,
                          },
                        }
                      : {})}
                  />
                  <TextField
                    id="vehicleBodyType"
                    label={t('forms.compound.vehicleBodyType')}
                    value={formik.values.vehicleBodyType}
                    input={{ maxLength: 50 }}
                    onChange={(v) => formik.setFieldValue('vehicleBodyType', v)}
                  />
                  <div
                    className={
                      styles[
                        isDesktop ? 'date-row-desktop-50' : 'date-row-mobile'
                      ]
                    }
                  >
                    <MaskedDateField
                      id="vehicleFirstRegistration"
                      label={t('forms.compound.vehicleFirstRegistration')}
                      monthYearSelectType="grid"
                      disableFuture
                      selected={
                        formik.values.vehicleFirstRegistration
                          ? new Date(formik.values.vehicleFirstRegistration)
                          : undefined
                      }
                      onSelect={(v) =>
                        formik.setFieldValue(
                          'vehicleFirstRegistration',
                          toIsoDate(v),
                        )
                      }
                      placeholder={t('common.dateFieldPlaceholder')}
                    />
                  </div>
                  <div className={styles['full-span']}>
                    <ChoiceGroup
                      id="vehicleCategoryCode"
                      name="vehicleCategoryCode"
                      label={t('forms.compound.vehicleCategory')}
                      inputType="radio"
                      value={formik.values.vehicleCategoryCode}
                      onChange={(val) =>
                        formik.setFieldValue('vehicleCategoryCode', val)
                      }
                      items={vehicleCategories.map((c) => ({
                        id: `vehicleCat-${c.code}`,
                        value: c.code,
                        label: c.name,
                        colProps: {
                          width: vehicleCategoryColWidth(c.code, radioRowsFit),
                        },
                      }))}
                      required
                      {...(formik.touched.vehicleCategoryCode &&
                      formik.errors.vehicleCategoryCode
                        ? {
                            helper: {
                              text: formik.errors.vehicleCategoryCode as string,
                              type: 'error' as const,
                            },
                          }
                        : {})}
                    />
                    {formik.values.vehicleCategoryCode ===
                      OTHER.VEHICLE_CATEGORY && (
                      <TextField
                        id="vehicleCategoryOther"
                        className="mt-1"
                        label={t('forms.compound.vehicleCategoryOther')}
                        value={formik.values.vehicleCategoryOther}
                        input={{ maxLength: 100 }}
                        onChange={(v) =>
                          formik.setFieldValue(
                            'vehicleCategoryOther',
                            v.toUpperCase(),
                          )
                        }
                        required
                        {...(formik.touched.vehicleCategoryOther &&
                        formik.errors.vehicleCategoryOther
                          ? {
                              helper: {
                                text: formik.errors
                                  .vehicleCategoryOther as string,
                                type: 'error' as const,
                              },
                            }
                          : {})}
                      />
                    )}
                  </div>
                  <TextField
                    id="vehicleMileage"
                    label={t('forms.compound.vehicleMileage')}
                    value={formik.values.vehicleMileage}
                    onChange={(v) => {
                      const numericValue = v.replace(/\D/g, '');
                      const parsedValue = parseInt(numericValue, 10) || 0;
                      formik.setFieldValue(
                        'vehicleMileage',
                        String(parsedValue),
                      );
                    }}
                    input={{ maxLength: 9 }}
                  />
                </div>
              </Card.Content>
            </Card>

            {/* Teekasutustasu */}
            <Card className="mb-1">
              <Card.Content>
                <Heading element="h3" className="mb-1">
                  {t('forms.compound.roadUsageViolation')}
                </Heading>
                <div className={gridClass}>
                  <ChoiceGroup
                    id="roadTaxStatus"
                    label={<strong>{t('forms.compound.roadTaxStatus')}</strong>}
                    name="roadTaxStatus"
                    inputType="radio"
                    direction={radioRowsFit ? 'row' : 'column'}
                    value={formik.values.roadTaxStatus}
                    onChange={(val) =>
                      formik.setFieldValue('roadTaxStatus', val)
                    }
                    items={[
                      {
                        id: 'road_tax_status_2',
                        value: 'Tasumata',
                        label: t('forms.compound.roadTaxStatusUnpaid'),
                      },
                      {
                        id: 'road_tax_status_3',
                        value: 'Tasutud väiksemas määras',
                        label: t('forms.compound.roadTaxStatusUnderpaid'),
                      },
                    ]}
                  />
                  <div>
                    {formik.values.roadTaxStatus && (
                      <Button
                        type="button"
                        size="small"
                        visualType="link"
                        onClick={() => formik.setFieldValue('roadTaxStatus', '')}
                      >
                        {t('forms.compound.roadTaxClear')}
                      </Button>
                    )}
                  </div>
                  <Textarea
                    id="roadTaxNotes"
                    label={t('forms.compound.roadTaxNotes')}
                    value={formik.values.roadTaxNotes}
                    input={{ maxLength: 4000 }}
                    onChange={(v) => formik.setFieldValue('roadTaxNotes', v)}
                    className={styles['full-span']}
                  />
                </div>
              </Card.Content>
            </Card>

            {/* Haagised */}
            <Card className="mb-1">
              <Card.Content>
                <Heading element="h3" className="mb-1">
                  {t('forms.compound.trailer')}
                </Heading>
                {formik.values.trailers.map(
                  (trailer: Trailer, index: number) => (
                    <Card key={index} className="mt-1 mb-1">
                      <Card.Content>
                        {trailerSearchError === index && (
                          <div className="mb-1">
                            <Alert
                              type="danger"
                              size="small"
                              onClose={() => setTrailerSearchError(null)}
                            >
                              {t('common.noResults')}
                            </Alert>
                          </div>
                        )}
                        <Heading element="h3" className="mb-1">
                          {t('forms.compound.trailerNumber', {
                            number: index + 1,
                          })}
                        </Heading>
                        <div
                          className={gridClass}
                          style={{ alignItems: 'start' }}
                        >
                          <div className={styles['select-row']}>
                            <div className={styles['select-wrapper']}>
                              <TextField
                                id={`trailerRegNr_${index}`}
                                label={t('forms.compound.trailerRegNr')}
                                value={trailer.regNr}
                                input={{ maxLength: 20 }}
                                onChange={(v) => {
                                  const u = [...formik.values.trailers];
                                  u[index] = {
                                    ...u[index],
                                    regNr: v.toUpperCase(),
                                  };
                                  formik.setFieldValue('trailers', u);
                                }}
                                required
                                {...((
                                  formik.touched.trailers as TrailerTouched[]
                                )?.[index]?.regNr &&
                                (formik.errors.trailers as TrailerErrors[])?.[
                                  index
                                ]?.regNr
                                  ? {
                                      helper: {
                                        text: (
                                          formik.errors
                                            .trailers as TrailerErrors[]
                                        )[index].regNr,
                                        type: 'error' as const,
                                      },
                                    }
                                  : {})}
                              />
                            </div>
                            <AsyncButton
                              type="button"
                              onClick={() => handleTrailerSearch(index)}
                            >
                              {t('forms.compound.searchTrafficRegister')}
                            </AsyncButton>
                          </div>
                          <div />
                          <TextField
                            id={`trailerMake_${index}`}
                            label={t('forms.compound.trailerMake')}
                            value={trailer.make}
                            input={{ maxLength: 100 }}
                            onChange={(v) => {
                              const u = [...formik.values.trailers];
                              u[index] = { ...u[index], make: v };
                              formik.setFieldValue('trailers', u);
                            }}
                          />
                          <TextField
                            id={`trailerModel_${index}`}
                            label={t('forms.compound.trailerModel')}
                            value={trailer.model}
                            input={{ maxLength: 100 }}
                            onChange={(v) => {
                              const u = [...formik.values.trailers];
                              u[index] = { ...u[index], model: v };
                              formik.setFieldValue('trailers', u);
                            }}
                          />
                          <TextField
                            id={`trailerVin_${index}`}
                            label={t('forms.compound.trailerVin')}
                            value={trailer.vin}
                            input={{ maxLength: 17 }}
                            onChange={(v) => {
                              const u = [...formik.values.trailers];
                              u[index] = { ...u[index], vin: v };
                              formik.setFieldValue('trailers', u);
                            }}
                          />
                          <Select
                            id={`trailerCountryCode_${index}`}
                            label={t('forms.compound.trailerCountry')}
                            options={countries}
                            value={
                              countries.find(
                                (o) => o.value === trailer.countryCode,
                              ) ?? null
                            }
                            onChange={(val) => {
                              const u = [...formik.values.trailers];
                              u[index] = {
                                ...u[index],
                                countryCode:
                                  val && !Array.isArray(val)
                                    ? (val as { value: string }).value
                                    : '',
                              };
                              formik.setFieldValue('trailers', u);
                            }}
                            required
                            {...((
                              formik.touched.trailers as TrailerTouched[]
                            )?.[index]?.countryCode &&
                            (formik.errors.trailers as TrailerErrors[])?.[index]
                              ?.countryCode
                              ? {
                                  helper: {
                                    text: (
                                      formik.errors.trailers as TrailerErrors[]
                                    )[index].countryCode,
                                    type: 'error' as const,
                                  },
                                }
                              : {})}
                          />
                          <TextField
                            id={`trailerBodyType_${index}`}
                            label={t('forms.compound.trailerBodyType')}
                            value={trailer.bodyType}
                            input={{ maxLength: 50 }}
                            onChange={(v) => {
                              const u = [...formik.values.trailers];
                              u[index] = { ...u[index], bodyType: v };
                              formik.setFieldValue('trailers', u);
                            }}
                          />
                          <div
                            className={
                              styles[
                                isDesktop
                                  ? 'date-row-desktop-50'
                                  : 'date-row-mobile'
                              ]
                            }
                          >
                            <MaskedDateField
                              id={`trailerFirstRegistration_${index}`}
                              label={t(
                                'forms.compound.trailerFirstRegistration',
                              )}
                              monthYearSelectType="grid"
                              disableFuture
                              selected={
                                trailer.firstRegistration
                                  ? new Date(trailer.firstRegistration)
                                  : undefined
                              }
                              onSelect={(v) => {
                                const u = [...formik.values.trailers];
                                u[index] = {
                                  ...u[index],
                                  firstRegistration: toIsoDate(v),
                                };
                                formik.setFieldValue('trailers', u);
                              }}
                              placeholder={t('common.dateFieldPlaceholder')}
                            />
                          </div>
                          <ChoiceGroup
                            id={`trailerCategoryCode_${index}`}
                            name={`trailerCategoryCode_${index}`}
                            label={t('forms.compound.trailerCategory')}
                            inputType="radio"
                            direction={radioRowsFit ? 'row' : 'column'}
                            value={trailer.categoryCode}
                            onChange={(val) => {
                              const u = [...formik.values.trailers];
                              u[index] = {
                                ...u[index],
                                categoryCode: val as string,
                              };
                              formik.setFieldValue('trailers', u);
                            }}
                            items={trailerCategories.map((c) => ({
                              id: `trailerCat-${index}-${c.code}`,
                              value: c.code,
                              label: c.name,
                            }))}
                            required
                            {...((
                              formik.touched.trailers as TrailerTouched[]
                            )?.[index]?.categoryCode &&
                            (formik.errors.trailers as TrailerErrors[])?.[index]
                              ?.categoryCode
                              ? {
                                  helper: {
                                    text: (
                                      formik.errors.trailers as TrailerErrors[]
                                    )[index].categoryCode,
                                    type: 'error' as const,
                                  },
                                }
                              : {})}
                          />
                          {trailer.categoryCode === OTHER.TRAILER_CATEGORY ? (
                            <TextField
                              id={`trailerCategoryOther_${index}`}
                              label={t('forms.compound.trailerCategoryOther')}
                              value={trailer.categoryOther}
                              input={{ maxLength: 100 }}
                              onChange={(v) => {
                                const u = [...formik.values.trailers];
                                u[index] = {
                                  ...u[index],
                                  categoryOther: v.toUpperCase(),
                                };
                                formik.setFieldValue('trailers', u);
                              }}
                              required
                              {...((
                                formik.touched.trailers as TrailerTouched[]
                              )?.[index]?.categoryOther &&
                              (formik.errors.trailers as TrailerErrors[])?.[
                                index
                              ]?.categoryOther
                                ? {
                                    helper: {
                                      text: (
                                        formik.errors
                                          .trailers as TrailerErrors[]
                                      )[index].categoryOther,
                                      type: 'error' as const,
                                    },
                                  }
                                : {})}
                            />
                          ) : (
                            <div />
                          )}
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'flex-end',
                              alignItems: 'flex-end',
                              gap: '0.5rem',
                            }}
                            className={styles['full-span']}
                          >
                            {(onAddTrailerControlForm ||
                              onEditTrailerControlForm) &&
                              (() => {
                                const trailerRegNrMatches =
                                  trailerFormRegNrs?.some(
                                    (r) => r && r === trailer.regNr,
                                  );
                                return trailerRegNrMatches ? (
                                  <Button
                                    type="button"
                                    visualType="secondary"
                                    onClick={() =>
                                      onEditTrailerControlForm?.(index)
                                    }
                                  >
                                    {t('forms.compound.editTrailerControlForm')}
                                  </Button>
                                ) : (
                                  <Button
                                    type="button"
                                    visualType="secondary"
                                    disabled={!trailer.regNr}
                                    onClick={() =>
                                      onAddTrailerControlForm?.(index)
                                    }
                                  >
                                    {t('forms.compound.addTrailerControlForm')}
                                  </Button>
                                );
                              })()}
                            <Button
                              type="button"
                              visualType="secondary"
                              onClick={() => {
                                if (onRemoveTrailer) {
                                  onRemoveTrailer(index);
                                } else {
                                  formik.setFieldValue(
                                    'trailers',
                                    formik.values.trailers.filter(
                                      (_: Trailer, i: number) => i !== index,
                                    ),
                                  );
                                }
                              }}
                            >
                              {t('forms.compound.removeTrailer')}
                            </Button>
                          </div>
                        </div>
                      </Card.Content>
                    </Card>
                  ),
                )}
                <Button
                  type="button"
                  onClick={() =>
                    formik.values.trailers.length < 3 &&
                    formik.setFieldValue('trailers', [
                      ...formik.values.trailers,
                      emptyTrailer(),
                    ])
                  }
                  disabled={formik.values.trailers.length >= 3}
                >
                  {t('forms.compound.addTrailer')}
                </Button>
              </Card.Content>
            </Card>

            {/* Ettevõte */}
            <Card className="mb-1">
              <Card.Content>
                <Heading element="h3">{t('forms.compound.company')}</Heading>
                <p className="mb-1">{t('forms.compound.companySubtitle')}</p>
                <Card className="mb-1">
                  <Card.Content>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                      className="mb-1"
                    >
                      <Heading element="h4">
                        {t('forms.compound.companyBusinessRegistrySearch')}
                      </Heading>
                      <Tooltip>
                        <Tooltip.Trigger>
                          <InfoButton />
                        </Tooltip.Trigger>
                        <Tooltip.Content>
                          {t('forms.compound.companyBusinessRegistryTooltip')}
                        </Tooltip.Content>
                      </Tooltip>
                    </div>
                    {companySearchError && (
                      <div className="mb-1">
                        <Alert
                          type="danger"
                          size="small"
                          onClose={() => setCompanySearchError(false)}
                        >
                          {t('common.noResults')}
                        </Alert>
                      </div>
                    )}
                    {companyPickerResults &&
                      companyPickerResults.length > 0 &&
                      onCompanyPicked &&
                      closeCompanyPicker && (
                        <CompanyPickerModal
                          companies={companyPickerResults}
                          onSelect={onCompanyPicked}
                          onClose={closeCompanyPicker}
                        />
                      )}
                    <div className={gridClass}>
                      <div className={styles['select-row']}>
                        <div className={styles['select-wrapper']}>
                          <TextField
                            id="companyRegCode"
                            label={t('forms.compound.companyRegCode')}
                            value={formik.values.companyRegCode}
                            input={{ maxLength: 20 }}
                            onChange={(v) =>
                              formik.setFieldValue('companyRegCode', v)
                            }
                            {...(formik.touched.companyRegCode &&
                            formik.errors.companyRegCode
                              ? {
                                  helper: {
                                    text: formik.errors
                                      .companyRegCode as string,
                                    type: 'error' as const,
                                  },
                                }
                              : {})}
                          />
                        </div>
                        <AsyncButton
                          type="button"
                          onClick={handleCompanySearch}
                        >
                          {t('forms.compound.companySearchButton')}
                        </AsyncButton>
                      </div>
                      <div className={styles['select-row']}>
                        <div className={styles['select-wrapper']}>
                          <TextField
                            id="companyName"
                            label={t('forms.compound.companyName')}
                            value={formik.values.companyName}
                            input={{ maxLength: 300 }}
                            onChange={(v) =>
                              formik.setFieldValue('companyName', v)
                            }
                            {...(formik.touched.companyName &&
                            formik.errors.companyName
                              ? {
                                  helper: {
                                    text: formik.errors.companyName as string,
                                    type: 'error' as const,
                                  },
                                }
                              : {})}
                          />
                        </div>
                        {handleCompanyNameSearch && (
                          <AsyncButton
                            type="button"
                            visualType="secondary"
                            onClick={handleCompanyNameSearch}
                          >
                            {t('forms.compound.companyNameSearchButton')}
                          </AsyncButton>
                        )}
                      </div>
                      <Select
                        id="companyCountryCode"
                        label={t('forms.compound.companyCountryCode')}
                        options={[{ value: '', label: '—' }, ...countries]}
                        value={
                          [{ value: '', label: '—' }, ...countries].find(
                            (o) =>
                              o.value ===
                              (formik.values.companyCountryCode ?? ''),
                          ) ?? null
                        }
                        onChange={(val) => {
                          const newCode =
                            val && !Array.isArray(val)
                              ? (val as { value: string }).value
                              : '';
                          formik.setFieldValue('companyCountryCode', newCode);
                          // Riigi vahetusel tühjenda maakond/linn — EE puhul on
                          // seal klassifikaatori ID, välisriigi puhul vabatekst,
                          // need ei tohi seguneda.
                          formik.setFieldValue('companyCounty', '');
                          formik.setFieldValue('companyCity', '');
                          handleCompanyCountyChange(undefined);
                        }}
                        required={!!formik.values.companyName}
                        {...(formik.touched.companyCountryCode &&
                        formik.errors.companyCountryCode
                          ? {
                              helper: {
                                text: formik.errors
                                  .companyCountryCode as string,
                                type: 'error' as const,
                              },
                            }
                          : {})}
                      />
                      {isCompanyForeign ? (
                        <TextField
                          id="companyCounty"
                          label={t('forms.compound.companyCounty')}
                          value={formik.values.companyCounty}
                          input={{ maxLength: 100 }}
                          onChange={(v) =>
                            formik.setFieldValue('companyCounty', v)
                          }
                        />
                      ) : (
                        <Select
                          id="companyCounty"
                          label={t('forms.compound.companyCounty')}
                          options={[
                            { value: '', label: '—' },
                            ...counties.map((c) => ({
                              value: String(c.id),
                              label: c.name,
                            })),
                          ]}
                          value={
                            [
                              { value: '', label: '—' },
                              ...counties.map((c) => ({
                                value: String(c.id),
                                label: c.name,
                              })),
                            ].find(
                              (o) =>
                                o.value === (formik.values.companyCounty ?? ''),
                            ) ?? null
                          }
                          onChange={(val) => {
                            const v =
                              val && !Array.isArray(val)
                                ? (val as { value: string }).value
                                : '';
                            formik.setFieldValue('companyCounty', v);
                            formik.setFieldValue('companyCity', '');
                            handleCompanyCountyChange(
                              v ? Number(v) : undefined,
                            );
                          }}
                          disabled={formik.values.companyCountryCode !== 'EE'}
                        />
                      )}
                      {isCompanyForeign ? (
                        <TextField
                          id="companyCity"
                          label={t('forms.compound.companyCity')}
                          value={formik.values.companyCity}
                          input={{ maxLength: 50 }}
                          onChange={(v) =>
                            formik.setFieldValue('companyCity', v)
                          }
                        />
                      ) : (
                        <Select
                          id="companyCity"
                          label={t('forms.compound.companyCity')}
                          options={[
                            { value: '', label: '—' },
                            ...companyCitiesParishes.map((c) => ({
                              value: String(c.id),
                              label: c.name,
                            })),
                          ]}
                          value={
                            [
                              { value: '', label: '—' },
                              ...companyCitiesParishes.map((c) => ({
                                value: String(c.id),
                                label: c.name,
                              })),
                            ].find(
                              (o) =>
                                o.value === (formik.values.companyCity ?? ''),
                            ) ?? null
                          }
                          onChange={(val) =>
                            formik.setFieldValue(
                              'companyCity',
                              val && !Array.isArray(val)
                                ? (val as { value: string }).value
                                : '',
                            )
                          }
                          disabled={!formik.values.companyCounty}
                        />
                      )}
                      <TextField
                        id="companyAddressLine1"
                        label={t('forms.compound.companyAddressLine1')}
                        value={formik.values.companyAddressLine1}
                        input={{ maxLength: 300 }}
                        onChange={(v) =>
                          formik.setFieldValue('companyAddressLine1', v)
                        }
                      />
                      <TextField
                        id="companyPostalCode"
                        label={t('forms.compound.companyPostalCode')}
                        value={formik.values.companyPostalCode}
                        input={{ maxLength: 20 }}
                        onChange={(v) =>
                          formik.setFieldValue('companyPostalCode', v)
                        }
                      />
                      <div />
                      <TextField
                        id="companyOwnerFirstName"
                        label={t('forms.compound.companyOwnerFirstName')}
                        value={formik.values.companyOwnerFirstName}
                        input={{ maxLength: 100 }}
                        onChange={(v) =>
                          formik.setFieldValue('companyOwnerFirstName', v)
                        }
                      />
                      <TextField
                        id="companyOwnerLastName"
                        label={t('forms.compound.companyOwnerLastName')}
                        value={formik.values.companyOwnerLastName}
                        input={{ maxLength: 100 }}
                        onChange={(v) =>
                          formik.setFieldValue('companyOwnerLastName', v)
                        }
                      />
                    </div>
                  </Card.Content>
                </Card>
                <Card className="mt-1">
                  <Card.Content>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                      className="mb-1"
                    >
                      <Heading element="h4">
                        {t('forms.compound.mtrSearch')}
                      </Heading>
                      <Tooltip>
                        <Tooltip.Trigger>
                          <InfoButton />
                        </Tooltip.Trigger>
                        <Tooltip.Content>
                          {t('forms.compound.mtrTooltip')}
                        </Tooltip.Content>
                      </Tooltip>
                    </div>
                    {mtrSearchError && (
                      <div className="mb-1">
                        <Alert
                          type="danger"
                          size="small"
                          onClose={() => setMtrSearchError(null)}
                        >
                          {t(mtrSearchError)}
                        </Alert>
                      </div>
                    )}
                    <p className="mb-1">
                      {t('forms.compound.companyRegCode')}:{' '}
                      <strong>{formik.values.companyRegCode || '—'}</strong>
                      {'  '}
                      {t('forms.compound.vehicleRegNr')}:{' '}
                      <strong>{formik.values.vehicleRegNr || '—'}</strong>
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        gap: '1rem',
                        alignItems: 'flex-end',
                        width: isDesktop ? '80%' : '100%',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <TextField
                          id="companyActivityLicenceCopyNumber"
                          label={t(
                            'forms.compound.companyActivityLicenceCopyNumber',
                          )}
                          value={formik.values.companyActivityLicenceCopyNumber}
                          input={{ maxLength: 100 }}
                          onChange={(v) =>
                            formik.setFieldValue(
                              'companyActivityLicenceCopyNumber',
                              v,
                            )
                          }
                        />
                      </div>
                      <AsyncButton type="button" onClick={handleMtrSearch}>
                        {t('forms.compound.mtrSearchButton')}
                      </AsyncButton>
                    </div>
                  </Card.Content>
                </Card>
              </Card.Content>
            </Card>

            {/* Juht */}
            {formik.values.drivers.map((_driver: Driver, index: number) => (
              <Card key={index} className="mb-1">
                <Card.Content>
                  <Heading element="h3" className="mb-1">
                    {index >= 1
                      ? t('forms.compound.teammate')
                      : t('forms.compound.driver')}
                  </Heading>
                  {authority === 'TRAM' && index === 0 && (
                    <div className="mb-1">
                      <Checkbox
                        id="driverNotApplicable"
                        name="driverNotApplicable"
                        value="driverNotApplicable"
                        label={t('forms.compound.driverNotApplicable')}
                        checked={formik.values.driverNotApplicable ?? false}
                        onChange={() =>
                          formik.setFieldValue(
                            'driverNotApplicable',
                            !formik.values.driverNotApplicable,
                          )
                        }
                      />
                    </div>
                  )}
                  {driverSearchError === index && (
                    <Alert
                      type="danger"
                      size="small"
                      className="mb-1"
                      onClose={() => setDriverSearchError(null)}
                    >
                      {t('forms.compound.driverPersonSearchError')}
                    </Alert>
                  )}
                  {driverSearchNotFound === index && (
                    <Alert
                      type="warning"
                      size="small"
                      className="mb-1"
                      onClose={() => setDriverSearchNotFound(null)}
                    >
                      {t('common.noResults')}
                    </Alert>
                  )}
                  <WithRelatedDriverCards driver={formik.values.drivers[index]} excludeFormKey={savedFormId} enabled={authority !== 'TRAM'}>
                  <div className={gridClass} style={{ alignItems: 'start' }}>
                    <TextField
                      id={`driverFirstName_${index}`}
                      label={t('forms.compound.driverFirstName')}
                      value={formik.values.drivers[index]?.firstName ?? ''}
                      input={{ maxLength: 100 }}
                      onChange={(v) => {
                        const u = [...formik.values.drivers];
                        u[index] = { ...u[index], firstName: v };
                        formik.setFieldValue('drivers', u);
                      }}
                      required={
                        index >= 1 || !formik.values.driverNotApplicable
                      }
                      {...((formik.touched.drivers as DriverTouched[])?.[index]
                        ?.firstName &&
                      (formik.errors.drivers as DriverErrors[])?.[index]
                        ?.firstName
                        ? {
                            helper: {
                              text: (formik.errors.drivers as DriverErrors[])[
                                index
                              ].firstName,
                              type: 'error' as const,
                            },
                          }
                        : {})}
                    />
                    <TextField
                      id={`driverLastName_${index}`}
                      label={t('forms.compound.driverLastName')}
                      value={formik.values.drivers[index]?.lastName ?? ''}
                      input={{ maxLength: 100 }}
                      onChange={(v) => {
                        const u = [...formik.values.drivers];
                        u[index] = { ...u[index], lastName: v };
                        formik.setFieldValue('drivers', u);
                      }}
                      required={
                        index >= 1 || !formik.values.driverNotApplicable
                      }
                      {...((formik.touched.drivers as DriverTouched[])?.[index]
                        ?.lastName &&
                      (formik.errors.drivers as DriverErrors[])?.[index]
                        ?.lastName
                        ? {
                            helper: {
                              text: (formik.errors.drivers as DriverErrors[])[
                                index
                              ].lastName,
                              type: 'error' as const,
                            },
                          }
                        : {})}
                    />
                    {/* EE isikukood + Otsi-nupp — grid-veerg 1, eesnime all */}
                    <div className={styles['select-row']}>
                      <div className={styles['select-wrapper']}>
                        <TextField
                          id={`driverPersonalCodeEe_${index}`}
                          label={t('forms.compound.driverPersonalCodeEe')}
                          value={
                            formik.values.drivers[index]?.personalCodeEe ?? ''
                          }
                          input={{ maxLength: 11 }}
                          onChange={(v) => {
                            const u = [...formik.values.drivers];
                            u[index] = {
                              ...u[index],
                              personalCodeEe: v,
                            };
                            formik.setFieldValue('drivers', u);
                          }}
                          {...((formik.touched.drivers as DriverTouched[])?.[
                            index
                          ]?.personalCodeEe &&
                          (formik.errors.drivers as DriverErrors[])?.[index]
                            ?.personalCodeEe
                            ? {
                                helper: {
                                  text: (
                                    formik.errors.drivers as DriverErrors[]
                                  )[index].personalCodeEe,
                                  type: 'error' as const,
                                },
                              }
                            : {})}
                        />
                      </div>
                      <Button
                        type="button"
                        disabled={driverSearchLoading === index}
                        onClick={() => handleDriverPersonSearch(index)}
                      >
                        {t('forms.compound.driverPersonSearchButton')}
                      </Button>
                    </div>
                    {isDesktop && <div></div>}
                    {/* Välismaa isikukood — järgmine rida, veerg 1 */}
                    <TextField
                      id={`driverPersonalCodeForeign_${index}`}
                      label={t('forms.compound.driverPersonalCodeForeign')}
                      value={
                        formik.values.drivers[index]?.personalCodeForeign ?? ''
                      }
                      input={{ maxLength: 50 }}
                      onChange={(v) => {
                        const u = [...formik.values.drivers];
                        u[index] = {
                          ...u[index],
                          personalCodeForeign: v,
                        };
                        formik.setFieldValue('drivers', u);
                      }}
                      {...((formik.touched.drivers as DriverTouched[])?.[index]
                        ?.personalCodeForeign &&
                      (formik.errors.drivers as DriverErrors[])?.[index]
                        ?.personalCodeForeign
                        ? {
                            helper: {
                              text: (formik.errors.drivers as DriverErrors[])[
                                index
                              ].personalCodeForeign,
                              type: 'error' as const,
                            },
                          }
                        : {})}
                    />
                    <Select
                      id={`driverCitizenshipCode_${index}`}
                      label={t('forms.compound.driverCitizenshipCode')}
                      options={[{ value: '', label: '—' }, ...countries]}
                      value={
                        [{ value: '', label: '—' }, ...countries].find(
                          (o) =>
                            o.value ===
                            (formik.values.drivers[index]?.citizenshipCode ??
                              ''),
                        ) ?? null
                      }
                      onChange={(val) => {
                        const u = [...formik.values.drivers];
                        u[index] = {
                          ...u[index],
                          citizenshipCode:
                            val && !Array.isArray(val)
                              ? (val as { value: string }).value
                              : '',
                        };
                        formik.setFieldValue('drivers', u);
                      }}
                    />
                    <div
                      className={
                        styles[
                          isDesktop ? 'date-row-desktop-50' : 'date-row-mobile'
                        ]
                      }
                    >
                      <MaskedDateField
                        id={`driverBirthDate_${index}`}
                        label={t('forms.compound.driverBirthDate')}
                        monthYearSelectType="grid"
                        disableFuture
                        selected={
                          formik.values.drivers[index]?.birthDate
                            ? new Date(formik.values.drivers[index].birthDate)
                            : undefined
                        }
                        onSelect={(v) => {
                          const u = [...formik.values.drivers];
                          u[index] = { ...u[index], birthDate: toIsoDate(v) };
                          formik.setFieldValue('drivers', u);
                        }}
                        placeholder={t('common.dateFieldPlaceholder')}
                        required={
                          index >= 1 || !formik.values.driverNotApplicable
                        }
                        inputProps={
                          (formik.touched.drivers as DriverTouched[])?.[index]
                            ?.birthDate &&
                          (formik.errors.drivers as DriverErrors[])?.[index]
                            ?.birthDate
                            ? {
                                helper: {
                                  text: (
                                    formik.errors.drivers as DriverErrors[]
                                  )[index].birthDate,
                                  type: 'error' as const,
                                },
                              }
                            : undefined
                        }
                      />
                    </div>
                  </div>
                  </WithRelatedDriverCards>
                  {index >= 1 && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '0.5rem',
                        marginTop: '1rem',
                      }}
                    >
                      {teammateFormExists ? (
                        <Button
                          type="button"
                          visualType="secondary"
                          onClick={() => onEditTeammateControlForm?.()}
                        >
                          {t('forms.compound.editTeammateControlForm')}
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          visualType="secondary"
                          onClick={() => onAddTeammateControlForm?.()}
                        >
                          {t('forms.compound.addTeammateControlForm')}
                        </Button>
                      )}
                      <Button
                        type="button"
                        visualType="secondary"
                        onClick={() => {
                          if (teammateFormExists && onRemoveTeammate) {
                            onRemoveTeammate();
                            return;
                          }
                          formik.setFieldValue(
                            'drivers',
                            formik.values.drivers.slice(0, 1),
                          );
                        }}
                      >
                        {t('forms.compound.removeTeammate')}
                      </Button>
                    </div>
                  )}
                </Card.Content>
              </Card>
            ))}

            {formik.values.drivers.length < 2 && (
              <div className="mb-1">
                <Button
                  type="button"
                  visualType="secondary"
                  onClick={() =>
                    formik.setFieldValue('drivers', [
                      ...formik.values.drivers,
                      emptyDriver(),
                    ])
                  }
                >
                  {t('forms.compound.addTeammate')}
                </Button>
              </div>
            )}

            {/* Inspektor */}
            <Card className="mb-1">
              <Card.Content>
                <Heading element="h3" className="mb-1">
                  {t('forms.compound.inspector')}
                </Heading>
                <div className={gridClass}>
                  <TextField
                    id="inspectorFirstName"
                    label={t('forms.compound.inspectorFirstName')}
                    value={formik.values.inspectorFirstName}
                    input={{ maxLength: 100 }}
                    required
                    onChange={(v) =>
                      formik.setFieldValue('inspectorFirstName', v)
                    }
                    {...(formik.touched.inspectorFirstName &&
                    formik.errors.inspectorFirstName
                      ? {
                          helper: {
                            text: formik.errors.inspectorFirstName as string,
                            type: 'error' as const,
                          },
                        }
                      : {})}
                  />
                  <TextField
                    id="inspectorLastName"
                    label={t('forms.compound.inspectorLastName')}
                    value={formik.values.inspectorLastName}
                    input={{ maxLength: 100 }}
                    required
                    onChange={(v) =>
                      formik.setFieldValue('inspectorLastName', v)
                    }
                    {...(formik.touched.inspectorLastName &&
                    formik.errors.inspectorLastName
                      ? {
                          helper: {
                            text: formik.errors.inspectorLastName as string,
                            type: 'error' as const,
                          },
                        }
                      : {})}
                  />
                  <Select
                    id="inspectorOrganisation"
                    label={t('forms.compound.inspectorOrganisation')}
                    options={orgOptions}
                    value={
                      orgOptions.find(
                        (o) =>
                          o.value ===
                          String(formik.values.inspectorOrganisationId),
                      ) ?? null
                    }
                    onChange={handleOrgChange}
                    required
                    {...(formik.touched.inspectorOrganisationId &&
                    formik.errors.inspectorOrganisationId
                      ? {
                          helper: {
                            text: formik.errors
                              .inspectorOrganisationId as string,
                            type: 'error' as const,
                          },
                        }
                      : {})}
                  />
                  <Select
                    id="inspectorUnit"
                    label={t('forms.compound.inspectorUnit')}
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
                        (o) => o.value === (formik.values.inspectorUnit ?? ''),
                      ) ?? null
                    }
                    onChange={handleStructuralUnitChange}
                  />
                  <TextField
                    id="inspectorProfession"
                    label={t('forms.compound.inspectorProfession')}
                    value={formik.values.inspectorProfession}
                    input={{ maxLength: 150 }}
                    onChange={(v) =>
                      formik.setFieldValue('inspectorProfession', v)
                    }
                    required
                    {...(formik.touched.inspectorProfession &&
                    formik.errors.inspectorProfession
                      ? {
                          helper: {
                            text: formik.errors.inspectorProfession as string,
                            type: 'error' as const,
                          },
                        }
                      : {})}
                  />
                </div>
              </Card.Content>
            </Card>

            {formik.values.id && formType !== 'tram-card' && (
              <FormVersionsTable
                formId={formik.values.id}
                formType={formType}
                refreshKey={versionsRefreshKey}
              />
            )}
            {formType !== 'tram-card' && (
              <div className="confirm-button">
                <div className="page-actions-buttons">
                  <FormPrintButton
                    endpoint={printEndpoint}
                    id={formik.values.id}
                  />
                </div>
              </div>
            )}
          </div>
        </form>
      </Card.Content>
    </Card>
  );
}

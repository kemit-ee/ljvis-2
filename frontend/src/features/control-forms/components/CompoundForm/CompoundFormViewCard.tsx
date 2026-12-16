import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Card,
  DateField,
  Heading,
  Select,
  Text,
  TimeField,
} from '@tedi-design-system/react/tedi';
import type { CompoundForm, Trailer, Driver } from '../../types';
import { useClassifiers } from '../../../classifiers/ClassifierProvider';
import styles from '../../pages/compound-form/CompoundFormPage.module.css';
import { FormVersionsTable } from '../FormVersionsTable/FormVersionsTable';
import { FormPrintButton } from '../FormPrintButton/FormPrintButton';
import { Textarea } from '../../../../shared/components/Textarea';
import { TextField } from '../../../../shared/components/TextField';
import { WithRelatedDriverCards } from '../RelatedDriverCards/RelatedDriverCards';

interface CompoundFormViewCardProps {
  form: CompoundForm;
  isDesktop: boolean;
  canEdit: boolean;
  orgOptions: { label: string; value: string }[];
  structureUnits: { code: string; name: string }[];
  roads: { code: string; name: string }[];
  trailerCategories: { code: string; name: string }[];
  vehicleCategories: { code: string; name: string }[];
  counties: { id: number; name: string }[];
  citiesParishes: { id: number; name: string }[];
  companyCitiesParishes: { id: number; name: string }[];
  onEdit: () => void;
  canDelete?: boolean;
  onDelete?: () => void;
  isSnapshot?: boolean;
  formType: string;
  versionsRefreshKey?: number;
  printEndpoint?: string;
  snapshotId?: string;
}

export function CompoundFormViewCard({
  form,
  isDesktop,
  orgOptions,
  formType,
  versionsRefreshKey,
  printEndpoint = '/v1/control-forms/compound-form/read/print',
  snapshotId,
}: CompoundFormViewCardProps) {
  const { t } = useTranslation();
  const { getByCode, getChildren } = useClassifiers();

  const countries = useMemo(
    () =>
      getByCode('COUNTRY')
        .map((c) => ({ value: c.code, label: c.name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [getByCode],
  );

  const allRoads = useMemo(
    () => getByCode('ROAD_NAME').map((e) => ({ value: e.code, label: e.name })),
    [getByCode],
  );

  const allTrailerCategories = useMemo(
    () => getByCode('TRAILER_CATEGORY').map((e) => ({ code: e.code, name: e.name })),
    [getByCode],
  );

  const allVehicleCategories = useMemo(
    () => getByCode('VEHICLE_CATEGORY').map((e) => ({ code: e.code, name: e.name })),
    [getByCode],
  );

  const allCounties = useMemo(
    () =>
      getByCode('EHAK')
        .filter((e) => e.parentKey === null)
        .map((e) => ({ id: e.classifierValueKey, name: e.name })),
    [getByCode],
  );

  const allCitiesParishes = useMemo(
    () =>
      form.county
        ? getChildren('EHAK', Number(form.county)).map((e) => ({ id: e.classifierValueKey, name: e.name }))
        : [],
    [form.county, getChildren],
  );

  const allCompanyCitiesParishes = useMemo(
    () =>
      form.companyCounty
        ? getChildren('EHAK', Number(form.companyCounty)).map((e) => ({ id: e.classifierValueKey, name: e.name }))
        : [],
    [form.companyCounty, getChildren],
  );

  const allStructureUnits = useMemo(
    () => getByCode('STRUCTURE_UNIT').map((e) => ({ code: e.code, name: e.name })),
    [getByCode],
  );

  const disabled = true;
  const gridClass =
    styles[isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'];

  const trailers: Trailer[] = Array.isArray(form.trailers)
    ? form.trailers
    : typeof form.trailers === 'string'
      ? JSON.parse(form.trailers)
      : [];

  const drivers: Driver[] = Array.isArray(form.drivers)
    ? form.drivers
    : typeof form.drivers === 'string'
      ? JSON.parse(form.drivers)
      : [];

  return (
    <Card className="mb-1">
      <Card.Content>
        <div className="mb-1">
          <div className="page-header-title">
            <Heading element="h1" color="primary">
              {(form.formNumber ?? '').split('/')[0]}
            </Heading>
          </div>
        </div>

        <div className="p-0">
          {/* Kontrolli koht */}
          <Card className="mb-1">
            <Card.Content>
              <Heading element="h3" className="mb-1">
                {t('forms.compound.controlPlaceBasicInfo')}
              </Heading>
              <div className={gridClass}>
                <TextField
                  id="address"
                  label={t('forms.compound.address')}
                  value={form.address ?? ''}
                  disabled={disabled}
                />
                <Select
                  id="road"
                  label={t('forms.compound.road')}
                  options={allRoads}
                  value={allRoads.find((o) => o.value === form.road) ?? null}
                  disabled={disabled}
                />
                <TextField
                  id="kilometer"
                  label={t('forms.compound.kilometer')}
                  value={form.kilometer ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="roadOther"
                  label={t('forms.compound.road_other')}
                  value={form.roadOther ?? ''}
                  disabled={disabled}
                />
                <div
                  className={
                    styles[isDesktop ? 'three-col-desktop' : 'three-col-mobile']
                  }
                >
                  <TextField
                    id="controlCountryCode"
                    label={t('forms.foreign_violation.control_country_code')}
                    value={form.controlCountryCode}
                    disabled
                    onChange={() => undefined}
                  />
                  <Select
                    id="county"
                    label={t('forms.foreign_violation.county')}
                    options={allCounties.map((c) => ({
                      value: String(c.id),
                      label: c.name,
                    }))}
                    value={
                      allCounties
                        .map((c) => ({ value: String(c.id), label: c.name }))
                        .find((o) => o.value === form.county) ?? null
                    }
                    disabled={disabled}
                  />
                  <Select
                    id="city"
                    label={t('forms.foreign_violation.city')}
                    options={allCitiesParishes.map((c) => ({
                      value: String(c.id),
                      label: c.name,
                    }))}
                    value={
                      allCitiesParishes
                        .map((c) => ({ value: String(c.id), label: c.name }))
                        .find((o) => o.value === form.city) ?? null
                    }
                    disabled={disabled}
                  />
                </div>
                <Text id="road_type">Tee liik: {form.road_type}</Text>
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
                  <DateField
                    id="controlDate"
                    label={t('forms.compound.controlDate')}
                    monthYearSelectType="grid"
                    selected={
                      form.controlDate ? new Date(form.controlDate) : undefined
                    }
                    placeholder={t('common.dateFieldPlaceholder')}
                    inputProps={{ disabled }}
                  />
                  <TimeField
                    id="controlTime"
                    label={t('forms.compound.controlTime')}
                    value={form.controlTime?.slice(0, 5) ?? undefined}
                    placeholder={t('common.timeFieldPlaceholder')}
                    disabled={disabled}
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
              <div className={gridClass} style={{ alignItems: 'start' }}>
                <TextField
                  id="vehicleRegNr"
                  label={t('forms.compound.vehicleRegNr')}
                  value={form.vehicleRegNr ?? ''}
                  disabled={disabled}
                />
                <div />
                <TextField
                  id="vehicleMake"
                  label={t('forms.compound.vehicleMake')}
                  value={form.vehicleMake ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="vehicleModel"
                  label={t('forms.compound.vehicleModel')}
                  value={form.vehicleModel ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="vehicleVin"
                  label={t('forms.compound.vehicleVin')}
                  value={form.vehicleVin ?? ''}
                  disabled={disabled}
                />
                <Select
                  id="vehicleCountryCode"
                  label={t('forms.compound.vehicleCountry')}
                  options={countries}
                  value={
                    countries.find(
                      (o) => o.value === form.vehicleCountryCode,
                    ) ?? null
                  }
                  disabled={disabled}
                />
                <TextField
                  id="vehicleBodyType"
                  label={t('forms.compound.vehicleBodyType')}
                  value={form.vehicleBodyType ?? ''}
                  disabled={disabled}
                />
                <div
                  className={
                    styles[
                      isDesktop ? 'date-row-desktop-50' : 'date-row-mobile'
                    ]
                  }
                >
                  <DateField
                    id="vehicleFirstRegistration"
                    label={t('forms.compound.vehicleFirstRegistration')}
                    monthYearSelectType="grid"
                    selected={
                      form.vehicleFirstRegistration
                        ? new Date(form.vehicleFirstRegistration)
                        : undefined
                    }
                    placeholder={t('common.dateFieldPlaceholder')}
                    inputProps={{ disabled }}
                  />
                </div>
                <TextField
                  id="vehicleCategoryCode"
                  label={t('forms.compound.vehicleCategory')}
                  value={
                    allVehicleCategories
                      .map((c) => ({ value: c.code, label: c.name }))
                      .find((o) => o.value === form.vehicleCategoryCode)
                      ?.label ?? ''
                  }
                  disabled
                  onChange={() => undefined}
                />
                <TextField
                  id="vehicleCategoryOther"
                  label={t('forms.compound.vehicleCategoryOther')}
                  value={form.vehicleCategoryOther ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="vehicleMileage"
                  label={t('forms.compound.vehicleMileage')}
                  value={form.vehicleMileage ?? ''}
                  disabled={disabled}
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
                <TextField
                  id="roadTaxStatus"
                  label={t('forms.compound.roadTaxStatus')}
                  value={form.roadTaxStatus ?? ''}
                  disabled={disabled}
                />
                <div />
                <Textarea
                  id="roadTaxNotes"
                  label={t('forms.compound.roadTaxNotes')}
                  value={form.roadTaxNotes ?? ''}
                  className={styles['full-span']}
                  disabled={disabled}
                />
              </div>
            </Card.Content>
          </Card>

          {/* Haagised */}
          {trailers.length > 0 && (
            <Card className="mb-1">
              <Card.Content>
                <Heading element="h3" className="mb-1">
                  {t('forms.compound.trailer')}
                </Heading>
                {trailers.map((trailer: Trailer, index: number) => (
                  <Card key={index} className="mb-1">
                    <Card.Content>
                      <Heading element="h3" className="mb-1">
                        {t('forms.compound.trailerNumber', {
                          number: index + 1,
                        })}
                      </Heading>
                      <div
                        className={gridClass}
                        style={{ alignItems: 'start' }}
                      >
                        <TextField
                          id={`trailerRegNr_${index}`}
                          label={t('forms.compound.trailerRegNr')}
                          value={trailer.regNr ?? ''}
                          disabled={disabled}
                        />
                        <div />
                        <TextField
                          id={`trailerMake_${index}`}
                          label={t('forms.compound.trailerMake')}
                          value={trailer.make ?? ''}
                          disabled={disabled}
                        />
                        <TextField
                          id={`trailerModel_${index}`}
                          label={t('forms.compound.trailerModel')}
                          value={trailer.model ?? ''}
                          disabled={disabled}
                        />
                        <TextField
                          id={`trailerVin_${index}`}
                          label={t('forms.compound.trailerVin')}
                          value={trailer.vin ?? ''}
                          disabled={disabled}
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
                          disabled={disabled}
                        />
                        <TextField
                          id={`trailerBodyType_${index}`}
                          label={t('forms.compound.trailerBodyType')}
                          value={trailer.bodyType ?? ''}
                          disabled={disabled}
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
                          <DateField
                            id={`trailerFirstRegistration_${index}`}
                            label={t('forms.compound.trailerFirstRegistration')}
                            monthYearSelectType="grid"
                            selected={
                              trailer.firstRegistration
                                ? new Date(trailer.firstRegistration)
                                : undefined
                            }
                            placeholder={t('common.dateFieldPlaceholder')}
                            inputProps={{ disabled }}
                          />
                        </div>
                        <TextField
                          id={`trailerCategoryCode_${index}`}
                          label={t('forms.compound.trailerCategory')}
                          value={
                            allTrailerCategories.find(
                              (c) => c.code === trailer.categoryCode,
                            )?.name ?? ''
                          }
                          disabled={disabled}
                        />
                        <TextField
                          id={`trailerCategoryOther_${index}`}
                          label={t('forms.compound.trailerCategoryOther')}
                          value={trailer.categoryOther ?? ''}
                          disabled={disabled}
                        />
                      </div>
                    </Card.Content>
                  </Card>
                ))}
              </Card.Content>
            </Card>
          )}

          {/* Ettevõte */}
          <Card className="mb-1">
            <Card.Content>
              <Heading element="h3">{t('forms.compound.company')}</Heading>
              <p className="mb-1">{t('forms.compound.companySubtitle')}</p>
              <div className={gridClass}>
                <TextField
                  id="companyRegCode"
                  label={t('forms.compound.companyRegCode')}
                  value={form.companyRegCode ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="companyName"
                  label={t('forms.compound.companyName')}
                  value={form.companyName ?? ''}
                  disabled={disabled}
                />
                <Select
                  id="companyCountryCode"
                  label={t('forms.compound.companyCountryCode')}
                  options={countries}
                  value={
                    countries.find(
                      (o) => o.value === form.companyCountryCode,
                    ) ?? null
                  }
                  disabled={disabled}
                />
                {form.companyCountryCode && form.companyCountryCode !== 'EE' ? (
                  <TextField
                    id="companyCounty"
                    label={t('forms.compound.companyCounty')}
                    value={form.companyCounty ?? ''}
                    disabled={disabled}
                  />
                ) : (
                  <Select
                    id="companyCounty"
                    label={t('forms.compound.companyCounty')}
                    options={allCounties.map((c) => ({
                      value: String(c.id),
                      label: c.name,
                    }))}
                    value={
                      allCounties
                        .map((c) => ({ value: String(c.id), label: c.name }))
                        .find((o) => o.value === form.companyCounty) ?? null
                    }
                    disabled={disabled}
                  />
                )}
                {form.companyCountryCode && form.companyCountryCode !== 'EE' ? (
                  <TextField
                    id="companyCity"
                    label={t('forms.compound.companyCity')}
                    value={form.companyCity ?? ''}
                    disabled={disabled}
                  />
                ) : (
                  <Select
                    id="companyCity"
                    label={t('forms.compound.companyCity')}
                    options={allCompanyCitiesParishes.map((c) => ({
                      value: String(c.id),
                      label: c.name,
                    }))}
                    value={
                      allCompanyCitiesParishes
                        .map((c) => ({ value: String(c.id), label: c.name }))
                        .find((o) => o.value === form.companyCity) ?? null
                    }
                    disabled={disabled}
                  />
                )}
                <TextField
                  id="companyAddressLine1"
                  label={t('forms.compound.companyAddressLine1')}
                  value={form.companyAddressLine1 ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="companyPostalCode"
                  label={t('forms.compound.companyPostalCode')}
                  value={form.companyPostalCode ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="companyOwnerFirstName"
                  label={t('forms.compound.companyOwnerFirstName')}
                  value={form.companyOwnerFirstName ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="companyOwnerLastName"
                  label={t('forms.compound.companyOwnerLastName')}
                  value={form.companyOwnerLastName ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="companyActivityLicenceCopyNumber"
                  label={t('forms.compound.companyActivityLicenceCopyNumber')}
                  value={form.companyActivityLicenceCopyNumber ?? ''}
                  disabled={disabled}
                />
              </div>
            </Card.Content>
          </Card>

          {/* Juht */}
          {drivers.map((driver, index) => (
            <Card key={index} className="mb-1">
              <Card.Content>
                <Heading element="h3" className="mb-1">
                  {index >= 1
                    ? t('forms.compound.teammate')
                    : t('forms.compound.driver')}
                </Heading>
                <WithRelatedDriverCards driver={driver} excludeFormKey={String(form.id ?? '')} enabled={formType !== 'tram-card'}>
                <div className={gridClass} style={{ alignItems: 'start' }}>
                  <TextField
                    id={`driverFirstName_${index}`}
                    label={t('forms.compound.driverFirstName')}
                    value={driver.firstName ?? ''}
                    disabled={disabled}
                  />
                  <TextField
                    id={`driverLastName_${index}`}
                    label={t('forms.compound.driverLastName')}
                    value={driver.lastName ?? ''}
                    disabled={disabled}
                  />
                  <TextField
                    id={`driverPersonalCodeEe_${index}`}
                    label={t('forms.compound.driverPersonalCodeEe')}
                    value={driver.personalCodeEe ?? ''}
                    disabled={disabled}
                  />
                  {isDesktop && <div></div>}
                  <TextField
                    id={`driverPersonalCodeForeign_${index}`}
                    label={t('forms.compound.driverPersonalCodeForeign')}
                    value={driver.personalCodeForeign ?? ''}
                    disabled={disabled}
                  />
                  <Select
                    id={`driverCitizenshipCode_${index}`}
                    label={t('forms.compound.driverCitizenshipCode')}
                    options={countries}
                    value={
                      countries.find(
                        (o) => o.value === driver.citizenshipCode,
                      ) ?? null
                    }
                    disabled={disabled}
                  />
                  <div
                    className={
                      styles[
                        isDesktop ? 'date-row-desktop-50' : 'date-row-mobile'
                      ]
                    }
                  >
                    <DateField
                      id={`driverBirthDate_${index}`}
                      label={t('forms.compound.driverBirthDate')}
                      monthYearSelectType="grid"
                      selected={
                        driver.birthDate
                          ? new Date(driver.birthDate)
                          : undefined
                      }
                      placeholder={t('common.dateFieldPlaceholder')}
                      inputProps={{ disabled }}
                    />
                  </div>
                </div>
                </WithRelatedDriverCards>
              </Card.Content>
            </Card>
          ))}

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
                  value={form.inspectorFirstName ?? ''}
                  disabled={disabled}
                />
                <TextField
                  id="inspectorLastName"
                  label={t('forms.compound.inspectorLastName')}
                  value={form.inspectorLastName ?? ''}
                  disabled={disabled}
                />
                <Select
                  id="inspectorOrganisation"
                  label={t('forms.compound.inspectorOrganisation')}
                  options={orgOptions}
                  value={
                    orgOptions.find(
                      (o) => o.value === String(form.inspectorOrganisationId),
                    ) ?? null
                  }
                  disabled={disabled}
                />
                <Select
                  id="inspectorUnit"
                  label={t('forms.compound.inspectorUnit')}
                  options={allStructureUnits.map((opt) => ({
                    label: opt.name,
                    value: opt.code,
                  }))}
                  value={
                    allStructureUnits
                      .map((opt) => ({ label: opt.name, value: opt.code }))
                      .find((o) => o.value === form.inspectorUnit) ?? null
                  }
                  disabled={disabled}
                />
                <TextField
                  id="inspectorProfession"
                  label={t('forms.compound.inspectorProfession')}
                  value={form.inspectorProfession ?? ''}
                  disabled={disabled}
                />
              </div>
            </Card.Content>
          </Card>

          {form.id && formType !== 'tram-card' && (
            <FormVersionsTable
              formId={form.id}
              formType={formType}
              refreshKey={versionsRefreshKey}
            />
          )}
          {formType !== 'tram-card' && (
            <div className="confirm-button">
              <div className="page-actions-buttons">
                <FormPrintButton
                  endpoint={printEndpoint}
                  id={form.id}
                  snapshotId={snapshotId}
                />
              </div>
            </div>
          )}
        </div>
      </Card.Content>
    </Card>
  );
}

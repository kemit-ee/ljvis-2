import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Select,
  TextField,
  DateField,
} from '@tedi-design-system/react/tedi';
import { toIsoDate } from '../../../../hooks/dateUtils';
import { getSearchCarrierCountries } from '../../api';
import type { FormSearchFilters as Filters } from '../../types';
import { FORM_TYPE_META, FORM_TYPE_ORDER } from './formSearchMeta';
import styles from './FormSearch.module.css';
import { useClassifiers } from '../../../classifiers/ClassifierProvider';
import { useMediaQuery } from '../../../../hooks/useMediaQuery.ts';
import { BREAKPOINTS } from '../../../../constants/constants.ts';

interface Option {
  value: string;
  label: string;
}

interface Props {
  draft: Filters;
  setField: (key: keyof Filters, value: string) => void;
  onSearch: () => void;
  onClear: () => void;
  resetKey: number;
}

const pick = (options: Option[], value: string): Option | null =>
  options.find((o) => o.value === value) ?? null;

const selected = (val: unknown): string =>
  val && !Array.isArray(val) ? (val as { value: string }).value : '';

const vrSanctionOptions = [
  { value: 'KORRAS', labelKey: 'forms.foreign_violation.sanctionKorras' },
  { value: 'EI_RAKENDATA', labelKey: 'forms.foreign_violation.sanctionEiRakendata' },
  { value: 'HOIATUS', labelKey: 'forms.foreign_violation.sanctionHoiatus' },
  { value: 'KABOTAAŽVEO AJUTINE KEELAMINE', labelKey: 'forms.foreign_violation.sanctionKabotaaz' },
  { value: 'TRAHV', labelKey: 'forms.foreign_violation.sanctionTrahv' },
  { value: 'LIIKLEMISKEELD', labelKey: 'forms.foreign_violation.sanctionLiiklemiskeeld' },
  { value: 'SÕIDUKI KASUTAMISE TAKISTAMINE', labelKey: 'forms.foreign_violation.sanctionSoiduk' },
  { value: 'MUU', labelKey: 'forms.foreign_violation.sanctionMuu' },
];

export function FormSearchFilters({
  draft,
  setField,
  onSearch,
  onClear,
  resetKey,
}: Props) {
  const { t } = useTranslation();
  const { getByCode } = useClassifiers();
  const isDesktop = useMediaQuery(BREAKPOINTS.DESKTOP);

  const formTypeOptions = useMemo<Option[]>(
    () =>
      FORM_TYPE_ORDER.map((code) => ({
        value: code,
        label: t(FORM_TYPE_META[code].labelKey),
      })),
    [t],
  );

  // Vormid hoiavad maakonda EHAK klassifikaatori väärtuse võtmena, mitte nimena
  const countyOptions = useMemo<Option[]>(
    () =>
      getByCode('EHAK')
        .filter((e) => e.parentKey === null)
        .map((e) => ({ value: String(e.classifierValueKey), label: e.name }))
        .sort((a, b) => a.label.localeCompare(b.label, 'et')),
    [getByCode],
  );

  const statusOptions = useMemo<Option[]>(
    () => [
      { value: 'saved', label: t('search.status.saved') },
      { value: 'confirmed', label: t('search.status.confirmed') },
      { value: 'published', label: t('search.status.published') },
    ],
    [t],
  );

  // Lisaks Eesti / Välisriigid segmentidele kõik riigid, mille vedaja kohta on kontroll tehtud
  const [carrierCountryCodes, setCarrierCountryCodes] = useState<string[]>([]);
  useEffect(() => {
    getSearchCarrierCountries()
      .then((rows) => setCarrierCountryCodes(rows.map((r) => r.countryCode)))
      .catch(() => setCarrierCountryCodes([]));
  }, []);

  const carrierOriginOptions = useMemo<Option[]>(
    () => [
      { value: 'ee', label: t('search.carrierOrigin.ee') },
      { value: 'foreign', label: t('search.carrierOrigin.foreign') },
      ...carrierCountryCodes
        .filter((code) => code && code !== 'EE')
        .map((code) => ({
          value: `country:${code}`,
          label: getByCode('COUNTRY').find((c) => c.code === code)?.name ?? code,
        }))
        .sort((a, b) => a.label.localeCompare(b.label, 'et')),
    ],
    [t, carrierCountryCodes, getByCode],
  );

  const violationOptions = useMemo<Option[]>(
    () => [
      { value: 'true', label: t('common.yes') },
      { value: 'false', label: t('common.no') },
    ],
    [t],
  );

  const countryOptions = useMemo<Option[]>(
    () =>
      getByCode('COUNTRY')
        .filter((c) => c.isValid !== false)
        .map((c) => ({ value: c.code, label: c.name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [getByCode],
  );

  const vrSanctionSelectOptions = useMemo<Option[]>(
    () => vrSanctionOptions.map((o) => ({ value: o.value, label: t(o.labelKey) })),
    [t],
  );

  const isVrSelected = draft.formType === 'foreign_violation';

  return (
    <div>
      <div
        className={styles['filter-grid']}
        style={isDesktop ? { width: '80%' } : undefined}
      >
        <DateField
          key={`search-date-from-${resetKey}`}
          id="search-date-from"
          label={t('search.filters.dateFrom')}
          monthYearSelectType="grid"
          selected={draft.dateFrom ? new Date(draft.dateFrom) : undefined}
          onSelect={(v) => setField('dateFrom', toIsoDate(v))}
          placeholder={t('common.dateFieldPlaceholder')}
        />
        <DateField
          key={`search-date-to-${resetKey}`}
          id="search-date-to"
          label={t('search.filters.dateTo')}
          monthYearSelectType="grid"
          selected={draft.dateTo ? new Date(draft.dateTo) : undefined}
          onSelect={(v) => setField('dateTo', toIsoDate(v))}
          placeholder={t('common.dateFieldPlaceholder')}
        />
        <Select
          id="search-form-type"
          label={t('search.filters.formType')}
          options={[{ value: '', label: '\u00a0' }, ...formTypeOptions]}
          value={pick(formTypeOptions, draft.formType)}
          onChange={(val) => setField('formType', selected(val))}
        />
        <TextField
          id="search-form-number"
          label={t('search.filters.formNumber')}
          value={draft.formNumber}
          onChange={(v) => setField('formNumber', v)}
        />
        <TextField
          id="search-vehicle-reg-nr"
          label={t('search.filters.vehicleRegNr')}
          value={draft.vehicleRegNr}
          onChange={(v) => setField('vehicleRegNr', v)}
        />
        <TextField
          id="search-company-reg-code"
          label={t('search.filters.companyRegCode')}
          value={draft.companyRegCode}
          onChange={(v) => setField('companyRegCode', v)}
        />
        <TextField
          id="search-company-name"
          label={t('search.filters.companyName')}
          value={draft.companyName}
          onChange={(v) => setField('companyName', v)}
        />
        <TextField
          id="search-driver"
          label={t('search.filters.driver')}
          value={draft.driver}
          onChange={(v) => setField('driver', v)}
        />
        <Select
          key={`search-county-${resetKey}`}
          id="search-county"
          label={t('search.filters.county')}
          options={[{ value: '', label: '\u00a0' }, ...countyOptions]}
          value={pick(countyOptions, draft.county)}
          onChange={(val) => setField('county', selected(val))}
        />
        <Select
          key={`search-carrier-origin-${resetKey}`}
          id="search-carrier-origin"
          label={t('search.filters.carrierOrigin')}
          options={[{ value: '', label: t('search.carrierOrigin.all') }, ...carrierOriginOptions]}
          value={
            pick(carrierOriginOptions, draft.carrierOrigin) ?? {
              value: '',
              label: t('search.carrierOrigin.all'),
            }
          }
          onChange={(val) => setField('carrierOrigin', selected(val))}
        />
        <Select
          id="search-has-violation"
          label={t('search.filters.hasViolation')}
          options={[{ value: '', label: '\u00a0' }, ...violationOptions]}
          value={pick(violationOptions, draft.hasViolation)}
          onChange={(val) => setField('hasViolation', selected(val))}
        />
        <Select
          id="search-status"
          label={t('search.filters.status')}
          options={[{ value: '', label: '\u00a0' }, ...statusOptions]}
          value={pick(statusOptions, draft.status)}
          onChange={(val) => setField('status', selected(val))}
        />
        {isVrSelected && (
          <Select
            id="search-vr-reporting-country"
            label={t('search.filters.vrReportingCountry')}
            options={countryOptions}
            value={pick(countryOptions, draft.vrReportingCountryCode)}
            onChange={(val) =>
              setField('vrReportingCountryCode', selected(val))
            }
          />
        )}
        {isVrSelected && (
          <Select
            id="search-vr-sanction-code"
            label={t('search.filters.vrSanctionCode')}
            options={vrSanctionSelectOptions}
            value={pick(vrSanctionSelectOptions, draft.vrSanctionCode)}
            onChange={(val) => setField('vrSanctionCode', selected(val))}
          />
        )}
      </div>
      <div className={styles['filter-actions']}>
        <Button onClick={onSearch}>{t('common.search')}</Button>
        <Button visualType="secondary" onClick={onClear}>
          {t('search.clear')}
        </Button>
      </div>
    </div>
  );
}

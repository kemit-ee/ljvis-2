import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { createColumnHelper } from '@tanstack/react-table';
import { AppTable } from '../../../../shared/components/AppTable';
import {
  Button,
  Card,
  DateField,
  Heading,
  Select,
  StatusBadge,
  Text,
  TextField,
} from '@tedi-design-system/react/tedi';
import { toIsoDate } from '../../../../hooks/dateUtils';
import type { NcrCaseListItem } from '../../types';
import { ErruStatusBadge } from '../../components/shared/ErruStatusBadge';
import { ErruDirection } from '../../components/shared/ErruDirection';
import { useNcrList } from './useNcrList';
import { useAuth } from '../../../auth/AuthContext';
import { useClassifierLabel } from '../../../classifiers/useClassifierLabel';
import { useClassifiers } from '../../../classifiers/ClassifierProvider';

const columnHelper = createColumnHelper<NcrCaseListItem>();

/**
 * Pink row = any case with an infringement; the extra danger border marks the ones an
 * official still has to act on (incoming, unresolved) - see needsAttention in search.sql.
 */
const rowClass = (row: NcrCaseListItem) =>
  [row.hasInfringement && 'ncr-row-infringement', row.needsAttention && 'ncr-row-attention']
    .filter(Boolean)
    .join(' ') || undefined;

/**
 * NCR case list (LJVIS2-65) — both incoming and outgoing, one row per case. Rows with an
 * infringement (hasInfringement, computed server-side) are pink (.ncr-row-infringement);
 * unresolved incoming ones also get a danger border (.ncr-row-attention). "Kuupäev" is the
 * sent date for outgoing and the arrival date for incoming cases. All filters are
 * AND-combined and applied only on "Otsi" (LJVIS2-65 §4 "Filtrid").
 */
export function NcrListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasAnyPermission } = useAuth();
  const { label, options } = useClassifierLabel();
  const { getErruMemberCountries } = useClassifiers();
  const forbidden = !hasAnyPermission(['ncr.list']);
  const canCreate = hasAnyPermission(['ncr.create']);

  const {
    data,
    totalRows,
    isLoading,
    pagination,
    setPagination,
    sorting,
    setSorting,
    draftFilters,
    setFilter,
    applyFilters,
    resetFilters,
    resetKey,
  } = useNcrList();

  const openCase = useCallback(
    (row: NcrCaseListItem) => navigate(`/erru/ncr/${row.businessCaseId}`),
    [navigate],
  );

  const countryOptions = useMemo(
    () => getErruMemberCountries().map((c) => ({ value: c.code, label: c.name })),
    [getErruMemberCountries],
  );
  const statusOptions = useMemo(() => options('NCR_REQUEST_STATUS'), [options]);
  const directionOptions = [
    { value: 'outgoing', label: t('erru.ncr.list.directionOutgoing') },
    { value: 'incoming', label: t('erru.ncr.list.directionIncoming') },
  ];
  const checkResultOptions = [
    { value: 'true', label: t('erru.ncr.list.withInfringement') },
    { value: 'false', label: t('erru.ncr.list.compliant') },
  ];
  const yesNoOptions = [
    { value: 'true', label: t('common.yes') },
    { value: 'false', label: t('common.no') },
  ];

  const columns = useMemo(
    () => [
      columnHelper.accessor('status', {
        enableHiding: false,
        header: t('erru.ncr.list.status'),
        enableSorting: true,
        cell: (info) => (
          <ErruStatusBadge status={info.getValue()}>
            {label('NCR_REQUEST_STATUS', info.getValue())}
          </ErruStatusBadge>
        ),
      }),
      columnHelper.accessor('hasInfringement', {
        header: t('erru.ncr.list.checkResult'),
        enableSorting: false,
        cell: (info) =>
          info.getValue() ? (
            <StatusBadge className="erru-badge" color="danger" icon="warning">
              {t('erru.ncr.list.withInfringement')}
            </StatusBadge>
          ) : (
            t('erru.ncr.list.compliant')
          ),
      }),
      columnHelper.accessor('direction', {
        header: t('erru.ncr.list.direction'),
        enableSorting: false,
        cell: (info) => (
          <ErruDirection direction={info.getValue()}>
            {info.getValue() === 'outgoing'
              ? t('erru.ncr.list.directionOutgoing')
              : t('erru.ncr.list.directionIncoming')}
          </ErruDirection>
        ),
      }),
      columnHelper.accessor('eventAt', {
        enableHiding: false,
        header: t('erru.ncr.list.eventAt'),
        enableSorting: true,
        cell: (info) => {
          const v = info.getValue();
          return v ? new Date(v).toLocaleDateString('et-EE') : '—';
        },
      }),
      columnHelper.accessor('businessCaseId', {
        enableHiding: false,
        header: t('erru.ncr.list.id'),
        enableSorting: true,
        cell: (info) => (
          <a
            href={`/erru/ncr/${info.row.original.businessCaseId}`}
            onClick={(e) => {
              e.preventDefault();
              openCase(info.row.original);
            }}
            className="table-link"
          >
            {info.getValue()}
          </a>
        ),
      }),
      columnHelper.accessor('ncrFrom', {
        enableHiding: false,
        header: t('erru.ncr.list.ncrFrom'),
        enableSorting: true,
        cell: (info) => label('COUNTRY', info.getValue()),
      }),
      columnHelper.accessor('ncrTo', {
        enableHiding: false,
        header: t('erru.ncr.list.ncrTo'),
        enableSorting: true,
        cell: (info) => label('COUNTRY', info.getValue()),
      }),
      columnHelper.accessor('transportUndertakingName', {
        header: t('erru.ncr.list.transportUndertakingName'),
        enableSorting: true,
        cell: (info) => info.getValue() || '—',
      }),
      columnHelper.accessor('handlerName', {
        header: t('erru.ncr.list.handler'),
        enableSorting: true,
        cell: (info) => (
          <span className="nowrap-cell">{info.getValue() || '—'}</span>
        ),
      }),
      columnHelper.accessor('automatic', {
        header: t('erru.ncr.list.automatic'),
        enableSorting: false,
        cell: (info) => (info.getValue() ? t('common.yes') : t('common.no')),
      }),
    ],
    [t, openCase, label],
  );

  if (forbidden) return <Text>{t('common.forbidden')}</Text>;

  return (
    <div>
      <Card className="mt-05">
        <Card.Content>
          <div className="card-main">
            <Heading element="h1">{t('erru.ncr.list.title')}</Heading>
            {canCreate && (
              <Button onClick={() => navigate('/erru/ncr/new')}>
                {t('erru.ncr.list.newMessage')}
              </Button>
            )}
          </div>

          {/* Filters refresh only on "Otsi" — editing must not auto-refetch. */}
          <div
            className="filter-bar filter-bar--compact"
          >
            <TextField
              size="small"
              id="ncr-filter-id"
              label={t('erru.ncr.list.id')}
              value={draftFilters.businessCaseId ?? ''}
              onChange={(v) => setFilter('businessCaseId', v)}
            />
            <TextField
              size="small"
              id="ncr-filter-undertaking"
              label={t('erru.ncr.list.transportUndertakingName')}
              value={draftFilters.transportUndertakingName ?? ''}
              onChange={(v) => setFilter('transportUndertakingName', v)}
            />
            <DateField
              inputProps={{ size: 'small' }}
              key={`ncr-date-from-${resetKey}`}
              id="ncr-filter-date-from"
              label={t('erru.ncr.list.dateFrom')}
              selected={
                draftFilters.dateFrom
                  ? new Date(draftFilters.dateFrom)
                  : undefined
              }
              onSelect={(v) => setFilter('dateFrom', toIsoDate(v))}
              placeholder={t('common.dateFieldPlaceholder')}
              monthYearSelectType="grid"
            />
            <DateField
              inputProps={{ size: 'small' }}
              key={`ncr-date-until-${resetKey}`}
              id="ncr-filter-date-until"
              label={t('erru.ncr.list.dateUntil')}
              selected={
                draftFilters.dateUntil
                  ? new Date(draftFilters.dateUntil)
                  : undefined
              }
              onSelect={(v) => setFilter('dateUntil', toIsoDate(v))}
              placeholder={t('common.dateFieldPlaceholder')}
              monthYearSelectType="grid"
            />
            <Select
              size="small"
              id="ncr-filter-from"
              label={t('erru.ncr.list.ncrFrom')}
              options={[{ value: '', label: '\u00a0' }, ...countryOptions]}
              value={
                countryOptions.find((o) => o.value === draftFilters.ncrFrom) ??
                null
              }
              onChange={(o) =>
                setFilter(
                  'ncrFrom',
                  (o as { value?: string } | null)?.value ?? '',
                )
              }
            />
            <Select
              size="small"
              id="ncr-filter-to"
              label={t('erru.ncr.list.ncrTo')}
              options={[{ value: '', label: '\u00a0' }, ...countryOptions]}
              value={
                countryOptions.find((o) => o.value === draftFilters.ncrTo) ??
                null
              }
              onChange={(o) =>
                setFilter(
                  'ncrTo',
                  (o as { value?: string } | null)?.value ?? '',
                )
              }
            />
            <Select
              size="small"
              id="ncr-filter-status"
              label={t('erru.ncr.list.status')}
              options={[{ value: '', label: '\u00a0' }, ...statusOptions]}
              value={
                statusOptions.find((o) => o.value === draftFilters.status) ??
                null
              }
              onChange={(o) =>
                setFilter(
                  'status',
                  (o as { value?: string } | null)?.value ?? '',
                )
              }
            />
            <Select
              size="small"
              id="ncr-filter-check-result"
              label={t('erru.ncr.list.checkResult')}
              options={[{ value: '', label: '\u00a0' }, ...checkResultOptions]}
              value={
                checkResultOptions.find(
                  (o) => o.value === draftFilters.hasInfringement,
                ) ?? null
              }
              onChange={(o) =>
                setFilter(
                  'hasInfringement',
                  (o as { value?: string } | null)?.value ?? '',
                )
              }
            />
            <Select
              size="small"
              id="ncr-filter-direction"
              label={t('erru.ncr.list.direction')}
              options={[{ value: '', label: '\u00a0' }, ...directionOptions]}
              value={
                directionOptions.find(
                  (o) => o.value === draftFilters.direction,
                ) ?? null
              }
              onChange={(o) =>
                setFilter(
                  'direction',
                  (o as { value?: string } | null)?.value ?? '',
                )
              }
            />
            <TextField
              size="small"
              id="ncr-filter-handler"
              label={t('erru.ncr.list.handlerFilter')}
              value={draftFilters.handlerPersonalCode ?? ''}
              onChange={(v) => setFilter('handlerPersonalCode', v)}
            />
            <Select
              size="small"
              id="ncr-filter-automatic"
              label={t('erru.ncr.list.automatic')}
              options={[{ value: '', label: ' ' }, ...yesNoOptions]}
              value={
                yesNoOptions.find(
                  (o) => o.value === draftFilters.automatic,
                ) ?? null
              }
              onChange={(o) =>
                setFilter(
                  'automatic',
                  (o as { value?: string } | null)?.value ?? '',
                )
              }
            />
            <Select
              size="small"
              id="ncr-filter-needs-attention"
              label={t('erru.ncr.list.needsAttention')}
              options={[{ value: '', label: '\u00a0' }, ...yesNoOptions]}
              value={
                yesNoOptions.find(
                  (o) => o.value === draftFilters.needsAttention,
                ) ?? null
              }
              onChange={(o) =>
                setFilter(
                  'needsAttention',
                  (o as { value?: string } | null)?.value ?? '',
                )
              }
            />
            <div className="filter-actions">
              <Button onClick={applyFilters}>{t('common.search')}</Button>
              <Button visualType="secondary" onClick={resetFilters}>
                {t('common.clear')}
              </Button>
            </div>
          </div>

          <AppTable
            customizable
            persistKey="erru-ncr-list"
            size="small"
            id="ncr-table"
            data={data}
            rowClassName={rowClass}
            columns={columns}
            isLoading={isLoading}
            totalRows={totalRows}
            pagination={pagination}
            onPaginationChange={setPagination}
            sorting={sorting}
            onSortingChange={setSorting}
            manualPagination
            manualSorting
          />
        </Card.Content>
      </Card>
    </div>
  );
}

import { useTranslation } from 'react-i18next';
import { Alert, Text } from '@tedi-design-system/react/tedi';
import type { PenaltyBasics, PenaltyObligation, PenaltySubject, ValidPenaltiesResult } from '../../../xroad/types';
import { formatDate } from '../../../../hooks/dateUtils';
import styles from './ValidPenaltiesCard.module.css';

const nameOrCode = (name?: string | null, code?: number | null): string =>
  name ?? (code != null ? String(code) : '—');

const formatAmount = (amount?: number | null, currency?: string): string =>
  amount == null ? '—' : `${amount.toLocaleString('et-EE', { minimumFractionDigits: 2 })} ${currency ?? ''}`.trim();

/** ISO dateTime -> yyyy-MM-dd, et formatDate töötaks. */
const dateOnly = (value?: string | null): string | null => (value ? value.slice(0, 10) : null);

const currencyOf = (o: PenaltyBasics): string | undefined =>
  o.currencyName ?? (o.currencyCode != null ? String(o.currencyCode) : undefined);

const qualificationsOf = (o: PenaltyObligation): string[] => [
  ...new Set(o.qualifications.map((q) => q.label ?? q.shortText ?? q.text).filter((l): l is string => !!l)),
];

/** Mõistetud summad valuutade kaupa, nt "2 800,00 EUR". */
const totalOf = (obligations: PenaltyObligation[]): string => {
  const totals = new Map<string | undefined, number>();
  obligations.forEach((o) => {
    if (o.amount != null) totals.set(currencyOf(o), (totals.get(currencyOf(o)) ?? 0) + o.amount);
  });
  return [...totals].map(([currency, sum]) => formatAmount(sum, currency)).join(', ');
};

export function ValidPenaltiesResultView({ result }: { result: ValidPenaltiesResult }) {
  const { t } = useTranslation();

  // Lõpetatud (teise karistusega asendatud) kohustis jääb nimekirja, kuid koondarvudesse ei lähe.
  const active = result.obligations.filter((o) => !o.terminated);
  const terminatedCount = result.obligations.length - active.length;

  const fulfilmentText = (o: PenaltyObligation): string => {
    if (o.terminated) return t('validPenalties.terminated');
    const paid = o.paidAmount != null && o.paidAmount > 0;
    if (!o.fulfilled && !paid && o.receipts.length === 0) return t('validPenalties.fulfilmentMissing');
    const parts: string[] = [];
    if (o.fulfilled) parts.push(o.fulfilmentDetailName ?? t('validPenalties.fulfilled'));
    if (paid) parts.push(`${t('validPenalties.paid')}: ${formatAmount(o.paidAmount, o.currencyName ?? undefined)}`);
    return parts.join('; ') || t('validPenalties.fulfilmentMissing');
  };

  const penaltyText = (o: PenaltyBasics): string => {
    const code = o.subTypeCode ?? o.typeCode;
    const name = o.subTypeName ?? o.typeName ?? (code != null ? String(code) : null);
    const duration = (
      [
        [o.durationYears, 'validPenalties.years'],
        [o.durationMonths, 'validPenalties.months'],
        [o.durationDays, 'validPenalties.days'],
        [o.durationHours, 'validPenalties.hours'],
      ] as const
    )
      .filter(([value]) => !!value)
      .map(([value, key]) => `${value} ${t(key)}`)
      .join(' ');
    const amount = o.amount != null ? formatAmount(o.amount, currencyOf(o)) : '';
    const dayRates = o.dayRates ? `(${o.dayRates} ${t('validPenalties.dayRates')})` : '';
    return [name, amount, dayRates, duration].filter(Boolean).join(' ') || '—';
  };

  const subjectDetails = (s: PenaltySubject): string =>
    (
      [
        ['validPenalties.sex', s.sexName],
        ['validPenalties.citizenship', s.citizenshipName],
        ['validPenalties.motherTongue', s.motherTongueName],
        ['validPenalties.education', s.educationName],
        ['validPenalties.maritalStatus', s.maritalStatusName],
        ['validPenalties.birthPlace', s.birthPlace],
        ['validPenalties.previousNames', s.previousNames],
        ['validPenalties.deathDate', s.deathDate && formatDate(dateOnly(s.deathDate))],
      ] as const
    )
      .filter(([, value]) => !!value)
      .map(([key, value]) => `${t(key)}: ${value}`)
      .join('; ');

  if (result.obligations.length === 0) {
    return (
      <Alert type="info" size="small" className="mt-1">
        {t('validPenalties.none')}
      </Alert>
    );
  }

  return (
    <div className="mt-1">
      {result.subjects?.map((s) => (
        <div key={`${s.name}${s.identifier ?? ''}`} className="mb-1">
          <Text>
            {[s.name, s.identifier, s.birthDate && `${t('validPenalties.birthDate')} ${formatDate(dateOnly(s.birthDate))}`]
              .filter(Boolean)
              .join(', ')}
          </Text>
          {subjectDetails(s) && <Text modifiers={['small']}>{subjectDetails(s)}</Text>}
        </div>
      ))}
      {!result.classifiersResolved && (
        <Alert type="warning" size="small" className="mb-1">
          {t('validPenalties.classifiersUnavailable')}
        </Alert>
      )}
      <Text className="mb-1">
        {t('validPenalties.count')}: {active.length}; {t('validPenalties.unfulfilled')}:{' '}
        {active.filter((o) => !o.fulfilled).length}
        {totalOf(active) && `; ${t('validPenalties.total')}: ${totalOf(active)}`}
        {terminatedCount > 0 && `; ${t('validPenalties.terminatedCount')}: ${terminatedCount}`}
      </Text>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>{t('validPenalties.qualification')}</th>
              <th className={styles.th}>{t('validPenalties.penalty')}</th>
              <th className={styles.th}>{t('validPenalties.offenceDate')}</th>
              <th className={styles.th}>{t('validPenalties.decision')}</th>
              <th className={styles.th}>{t('validPenalties.enforcementDate')}</th>
              <th className={styles.th}>{t('validPenalties.fulfilment')}</th>
              <th className={styles.th}>{t('validPenalties.caseNumber')}</th>
              <th className={styles.th}>{t('validPenalties.authority')}</th>
              <th className={styles.th}>{t('validPenalties.remarks')}</th>
            </tr>
          </thead>
          <tbody>
            {result.obligations.map((o, i) => {
              const quals = qualificationsOf(o);
              const fulfilment = fulfilmentText(o);
              const missing = fulfilment === t('validPenalties.fulfilmentMissing');
              return (
                <tr key={o.objectId ?? i}>
                  <td className={styles.td}>
                    {quals.length > 0 ? (
                      <ul className={styles.qualificationList}>
                        {quals.map((q) => (
                          <li key={q}>{q}</li>
                        ))}
                      </ul>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className={styles.td}>
                    <div>{penaltyText(o)}</div>
                    {o.replaces?.map((r, n) => (
                      <div key={n}>
                        {t('validPenalties.replaces')}: {penaltyText(r)}
                      </div>
                    ))}
                    {o.probation && <div>{t('validPenalties.probation')}</div>}
                  </td>
                  <td className={styles.td}>{formatDate(dateOnly(o.offenceDate))}</td>
                  <td className={styles.td}>
                    <div>{formatDate(dateOnly(o.decisionDate))}</div>
                    {o.decisions?.map((d, n) => (
                      <div key={n}>{[d.typeName, d.number].filter(Boolean).join(' ')}</div>
                    ))}
                  </td>
                  <td className={styles.td}>{formatDate(dateOnly(o.enforcementStartDate))}</td>
                  <td className={`${styles.td} ${missing ? styles.missingFulfilment : ''}`}>
                    <div>{fulfilment}</div>
                    {missing && o.enforcementDeadline && (
                      <div>
                        {t('validPenalties.deadline')}: {formatDate(dateOnly(o.enforcementDeadline))}
                      </div>
                    )}
                    {o.collectionStatusName && (
                      <div>
                        {t('validPenalties.collection')}: {o.collectionStatusName}
                      </div>
                    )}
                    {(o.statusName || o.statusCode != null) && <div>{nameOrCode(o.statusName, o.statusCode)}</div>}
                  </td>
                  <td className={styles.td}>{o.caseNumbers.join(', ') || '—'}</td>
                  <td className={styles.td}>{o.authorities?.join('; ') || '—'}</td>
                  <td className={styles.td}>{o.remarks.join('; ') || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {result.queriedAt && (
        <Text modifiers={['small']} className="mt-1">
          {t('validPenalties.queriedAt')}: {formatDate(dateOnly(result.queriedAt))}
        </Text>
      )}
    </div>
  );
}

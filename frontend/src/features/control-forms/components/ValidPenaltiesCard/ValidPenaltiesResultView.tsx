import { useTranslation } from 'react-i18next';
import { Alert, Text } from '@tedi-design-system/react/tedi';
import type { PenaltyObligation, PenaltySanction, ValidPenaltiesResult } from '../../../xroad/types';
import { formatDate } from '../../../../hooks/dateUtils';
import styles from './ValidPenaltiesCard.module.css';

const nameOrCode = (name?: string | null, code?: number | null): string =>
  name ?? (code != null ? String(code) : '—');

const formatAmount = (amount?: number | null, currency?: string): string =>
  amount == null ? '—' : `${amount.toLocaleString('et-EE', { minimumFractionDigits: 2 })} ${currency ?? ''}`.trim();

const sanctionsOf = (o: PenaltyObligation): PenaltySanction[] => o.decision.sanctions;

const qualificationsOf = (o: PenaltyObligation): string[] => {
  const seen = new Set<string>();
  sanctionsOf(o).forEach((s) =>
    s.convictionPoints.forEach((cp) =>
      cp.qualifications.forEach((q) => {
        const label = q.label ?? q.shortText ?? q.text;
        if (label) seen.add(label);
      }),
    ),
  );
  if (seen.size === 0) {
    o.decision.legalBasis.forEach((q) => {
      const label = q.label ?? q.shortText ?? q.text;
      if (label) seen.add(label);
    });
  }
  return [...seen];
};

const offenceDateOf = (o: PenaltyObligation): string | null =>
  sanctionsOf(o)
    .flatMap((s) => s.convictionPoints)
    .map((cp) => cp.offenceStartDate)
    .find((d): d is string => !!d) ?? null;

/** ISO dateTime -> yyyy-MM-dd, et formatDate töötaks. */
const dateOnly = (value?: string | null): string | null => (value ? value.slice(0, 10) : null);

const typeLabelOf = (o: PenaltyObligation): string => {
  const labels = sanctionsOf(o).map((s) => {
    const code = s.subTypeCode ?? s.typeCode;
    return code != null || s.subTypeName || s.typeName
      ? nameOrCode(s.subTypeName ?? s.typeName, code)
      : '';
  });
  const unique = [...new Set(labels.filter(Boolean))];
  return unique.length > 0 ? unique.join(', ') : '—';
};

export function ValidPenaltiesResultView({ result }: { result: ValidPenaltiesResult }) {
  const { t } = useTranslation();

  const fulfilmentText = (o: PenaltyObligation): string => {
    const paid = o.paidAmount != null && o.paidAmount > 0;
    if (!o.fulfilled && !paid && o.receipts.length === 0) return t('validPenalties.fulfilmentMissing');
    const parts: string[] = [];
    if (o.fulfilled) parts.push(o.fulfilmentDetailName ?? t('validPenalties.fulfilled'));
    if (paid) parts.push(`${t('validPenalties.paid')}: ${formatAmount(o.paidAmount, o.currencyName ?? undefined)}`);
    return parts.join('; ') || t('validPenalties.fulfilmentMissing');
  };

  if (result.obligations.length === 0) {
    return (
      <Alert type="info" size="small" className="mt-1">
        {t('validPenalties.none')}
      </Alert>
    );
  }

  return (
    <div className="mt-1">
      {!result.classifiersResolved && (
        <Alert type="warning" size="small" className="mb-1">
          {t('validPenalties.classifiersUnavailable')}
        </Alert>
      )}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>{t('validPenalties.qualification')}</th>
              <th className={styles.th}>{t('validPenalties.type')}</th>
              <th className={styles.th}>{t('validPenalties.amount')}</th>
              <th className={styles.th}>{t('validPenalties.status')}</th>
              <th className={styles.th}>{t('validPenalties.offenceDate')}</th>
              <th className={styles.th}>{t('validPenalties.enforcementDate')}</th>
              <th className={styles.th}>{t('validPenalties.fulfilment')}</th>
            </tr>
          </thead>
          <tbody>
            {result.obligations.map((o, i) => {
              const quals = qualificationsOf(o);
              const missing = fulfilmentText(o) === t('validPenalties.fulfilmentMissing');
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
                  <td className={styles.td}>{typeLabelOf(o)}</td>
                  <td className={styles.td}>
                    {formatAmount(o.amount, o.currencyName ?? (o.currencyCode != null ? String(o.currencyCode) : undefined))}
                  </td>
                  <td className={styles.td}>{nameOrCode(o.statusName, o.statusCode)}</td>
                  <td className={styles.td}>{formatDate(dateOnly(offenceDateOf(o)))}</td>
                  <td className={styles.td}>{formatDate(dateOnly(o.enforcementStartDate))}</td>
                  <td className={`${styles.td} ${missing ? styles.missingFulfilment : ''}`}>{fulfilmentText(o)}</td>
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

import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDate, formatDateTime } from '../../../../hooks/dateUtils';
import { useClassifierLabel } from '../../../classifiers/useClassifierLabel';
import type { NcrSeriousInfringement } from '../../../erru/types';
import type { ForeignViolationFormViolation, NcrSource } from '../../types';
import styles from './NcrHint.module.css';

type Part = [labelKey: string, value: ReactNode];

/** Väike hall rida välja all: mida ütles NCR-teade (või MTR). Ilma väärtuseta ei kuvata midagi. */
export function NcrHint({
  value,
  source = 'NCR',
}: {
  value?: ReactNode;
  source?: 'NCR' | 'MTR';
}) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <p className={styles.hint}>
      {source}: {value}
    </p>
  );
}

/** Mitu NCR-i andmevälja ühel real kujul „silt: väärtus · silt: väärtus"; tühjad jäetakse välja. */
function NcrParts({ parts }: { parts: Part[] }) {
  const { t } = useTranslation();
  const text = parts
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    )
    .map(([key, value]) => `${t(`erru.ncr.form.${key}`)}: ${value}`)
    .join(' · ');
  return <NcrHint value={text} />;
}

const date = (value?: string | null) =>
  value ? formatDate(value.slice(0, 10)) : '';

const infringementCode = (si: NcrSeriousInfringement) =>
  `${si.category ?? ''}${si.infringementType ?? ''}`;

/** Seob vormi rikkumised NCR-i omadega (sama kood järjekorras); `rest` = vormilt eemaldatud rikkumised. */
export function matchInfringements(
  violations: ForeignViolationFormViolation[],
  ncr?: NcrSource | null,
) {
  const rest = [...(ncr?.seriousInfringements ?? [])];
  const matched = violations.map((v) => {
    const index = rest.findIndex((si) => infringementCode(si) === v.code);
    return index === -1 ? undefined : rest.splice(index, 1)[0];
  });
  return { matched, rest };
}

/** Teate üldandmed, millel vr-kaardil oma välja ei ole. */
export function NcrMessageHint({ ncr }: { ncr?: NcrSource | null }) {
  const { label } = useClassifierLabel();
  if (!ncr) return null;
  return (
    <NcrParts
      parts={[
        ['messageNumber', ncr.businessCaseId],
        ['messageDate', ncr.sentAt && formatDateTime(ncr.sentAt)],
        [
          'requestSource',
          ncr.requestSource && label('NCR_REQUEST_SOURCE', ncr.requestSource),
        ],
        [
          'requestPurpose',
          ncr.requestPurpose &&
            label('NCR_REQUEST_PURPOSE', ncr.requestPurpose),
        ],
        [
          'checkResult',
          ncr.checkResult && label('NCR_CHECK_RESULT', ncr.checkResult),
        ],
      ]}
    />
  );
}

export function NcrMinorHint({ ncr }: { ncr?: NcrSource | null }) {
  const minor = ncr?.minorInfringement;
  if (!minor) return null;
  return (
    <NcrParts
      parts={[
        ['minorInfringementCount', minor.numberOfInfringements],
        ['minorInfringementDate', date(minor.dateOfInfringement)],
      ]}
    />
  );
}

export function NcrInfringementHint({
  infringement: si,
  withCode = false,
}: {
  infringement?: NcrSeriousInfringement;
  withCode?: boolean;
}) {
  const { t } = useTranslation();
  if (!si) return null;
  return (
    <NcrParts
      parts={[
        ['infringementType', withCode ? infringementCode(si) : ''],
        ['infringementDate', date(si.dateOfInfringement)],
        ['detectionCheckDate', date(si.detectionCheckDate)],
        [
          'appealPossible',
          si.appealPossible == null
            ? ''
            : t(si.appealPossible ? 'common.yes' : 'common.no'),
        ],
      ]}
    />
  );
}

/** Kõik määratud karistused, igaüks oma real. */
export function NcrPenaltiesImposedHint({
  infringement,
}: {
  infringement?: NcrSeriousInfringement;
}) {
  const { t } = useTranslation();
  const { label } = useClassifierLabel();
  const executed = (value?: string) => {
    if (!value) return '';
    if (value === 'Yes') return t('common.yes');
    if (value === 'No') return t('common.no');
    return label('NCR_IS_EXECUTED', value);
  };
  return (infringement?.penaltiesImposed ?? []).map((p, i) => (
    <NcrParts
      key={i}
      parts={[
        [
          'penaltyTypeImposed',
          p.penaltyTypeImposed &&
            label('NCR_PENALTY_TYPE_IMPOSED_REQ', p.penaltyTypeImposed),
        ],
        ['penaltyImposedIdentifier', p.penaltyImposedIdentifier],
        ['finalDecisionDate', date(p.finalDecisionDate)],
        ['isExecuted', executed(p.isExecuted)],
        ['notExecutedReason', p.notExecutedReason],
        ['penaltyStartDate', date(p.startDate)],
        ['penaltyEndDate', date(p.endDate)],
      ]}
    />
  ));
}

/** Kõik taotletud karistused, igaüks oma real. */
export function NcrPenaltiesRequestedHint({
  infringement,
}: {
  infringement?: NcrSeriousInfringement;
}) {
  const { label } = useClassifierLabel();
  return (infringement?.penaltiesRequested ?? []).map((p, i) => (
    <NcrParts
      key={i}
      parts={[
        [
          'penaltyTypeRequested',
          p.penaltyTypeRequested &&
            label('NCR_PENALTY_TYPE_REQUESTED', p.penaltyTypeRequested),
        ],
        ['penaltyRequestedIdentifier', p.penaltyRequestedIdentifier],
        ['penaltyDuration', p.duration],
      ]}
    />
  ));
}

/** NCR-i rikkumised, mida vormil (enam) valitud ei ole, et ükski teate andmeväli ei kaoks vaatest. */
export function NcrUnmatchedInfringements({
  infringements,
}: {
  infringements: NcrSeriousInfringement[];
}) {
  const { t } = useTranslation();
  if (infringements.length === 0) return null;
  return (
    <div className="mb-1">
      <p className={styles.hint}>{t('forms.foreign_violation.ncrUnmatched')}</p>
      {infringements.map((si, i) => (
        <div key={i} className={styles.group}>
          <NcrInfringementHint infringement={si} withCode />
          <NcrPenaltiesImposedHint infringement={si} />
          <NcrPenaltiesRequestedHint infringement={si} />
        </div>
      ))}
    </div>
  );
}

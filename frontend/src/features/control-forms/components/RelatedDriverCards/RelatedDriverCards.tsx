import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FORM_TYPE_META } from '../../pages/search/formSearchMeta';
import type { Driver, RelatedDriverSubForm } from '../../types';
import { useRelatedDriverForms, type RelatedState } from './useRelatedDriverForms';
import styles from './RelatedDriverCards.module.css';

function groupByCompound(rows: RelatedDriverSubForm[]) {
  const groups = new Map<number, RelatedDriverSubForm[]>();
  rows.forEach((row) => {
    groups.set(row.compoundFormKey, [...(groups.get(row.compoundFormKey) ?? []), row]);
  });
  return [...groups.values()];
}

/** Link ainult avalikustatud vormil; uus kaart, et pooleli vorm ei läheks kaotsi. */
function FormEntry({
  formType,
  formKey,
  published,
  violation,
  name,
  detail,
}: {
  formType: string;
  formKey: number;
  published: boolean;
  violation: boolean;
  name: string | null;
  detail?: string | null;
}) {
  const { t } = useTranslation();
  const meta = FORM_TYPE_META[formType];
  // Number ja kuupäev ei murdu keskelt.
  const label = (
    <>
      {name}
      {name && detail ? ' · ' : null}
      {detail && <span className={styles.number}>{detail}</span>}
    </>
  );
  return (
    <span className={violation ? styles.violation : undefined}>
      {published && meta ? (
        <Link to={meta.route(formKey)} target="_blank" rel="noopener" title={t('forms.compound.related.opensInNewTab')}>
          {label}
        </Link>
      ) : (
        <span>{label}</span>
      )}
      {violation && (
        <strong className={styles.tag}>{t('forms.compound.related.withViolation')}</strong>
      )}
    </span>
  );
}

function RelatedList({ state }: { state: RelatedState }) {
  const { t } = useTranslation();
  if (state.status === 'loading') return <p>{t('forms.compound.related.loading')}</p>;
  if (state.status === 'error') return <p>{t('forms.compound.related.error')}</p>;
  if (state.status !== 'done') return null;

  const groups = groupByCompound(state.rows);
  return (
    <>
      <p className={styles.title}>
        {t('forms.compound.related.title', { total: groups.length })}
      </p>
      <ul className={styles.list}>
        {groups.map((subForms) => {
          const compound = subForms[0];
          return (
            <li key={compound.compoundFormKey}>
              <FormEntry
                formType="compound"
                formKey={compound.compoundFormKey}
                published={compound.compoundStatus === 'published'}
                violation={subForms.some((s) => s.hasViolation)}
                name={compound.compoundFormNumber}
                detail={compound.controlDate?.slice(0, 10).split('-').reverse().join('.')}
              />
              <ul className={styles.subList}>
                {subForms.map((sub) => {
                  const meta = FORM_TYPE_META[sub.formType];
                  return (
                    <li key={`${sub.formType}-${sub.formKey}`}>
                      <FormEntry
                        formType={sub.formType}
                        formKey={sub.formKey}
                        published={sub.status === 'published'}
                        violation={sub.hasViolation}
                        name={meta ? t(meta.labelKey) : sub.formType}
                        detail={sub.formNumber}
                      />
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Juhi väljad ja nende kõrval (kitsal ekraanil all) sama isiku varasemad kontrollkaardid. */
export function WithRelatedDriverCards({
  driver,
  excludeFormKey = '',
  enabled = true,
  children,
}: {
  driver: Partial<Driver> | undefined;
  excludeFormKey?: string;
  enabled?: boolean;
  children: ReactNode;
}) {
  const state = useRelatedDriverForms(driver, excludeFormKey, enabled);
  return (
    <div className={styles.layout}>
      <div className={styles.fields}>{children}</div>
      {state.status !== 'idle' && (
        <aside className={styles.panel} aria-live="polite">
          <RelatedList state={state} />
        </aside>
      )}
    </div>
  );
}

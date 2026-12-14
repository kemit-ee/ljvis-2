import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Alert, Button, Card, Heading, Select, Text, TextField } from '@tedi-design-system/react/tedi';
import { useAuth } from '../../../auth/AuthContext';
import { toIsoDate } from '../../../../hooks/dateUtils';
import { MaskedDateField } from '../../../control-forms/components/shared/MaskedDateField';
import { ValidPenaltiesResultView } from '../../../control-forms/components/ValidPenaltiesCard/ValidPenaltiesResultView';
import type { ValidPenaltiesResult } from '../../../xroad/types';
import { canSubmit, touchedGroups, XROAD_QUERIES, type XroadQueryField, type XroadQueryValues } from '../../catalogue';
import { runXroadQuery, type XroadQueryOutcome } from '../../api';
import styles from './XroadQueryPage.module.css';

function RawBlock({ id, title, text }: Readonly<{ id: string; title: string; text: string }>) {
  const { t } = useTranslation();
  return (
    <details className="mt-1" open>
      <summary className={styles.summary}>{title}</summary>
      <Button type="button" visualType="secondary" size="small" className="mt-05" onClick={() => void navigator.clipboard.writeText(text)}>
        {t('xroadQuery.copy')}
      </Button>
      <pre id={id} className={styles.pre}>
        {text}
      </pre>
    </details>
  );
}

/**
 * Haldus > X-tee päringud: choose a query, fill its fields, see the whole X-tee answer
 * (readable view where one exists, JSON and the unchanged XML).
 */
export function XroadQueryPage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [values, setValues] = useState<XroadQueryValues>({});
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [outcome, setOutcome] = useState<XroadQueryOutcome | null>(null);

  const queries = XROAD_QUERIES.filter((q) => q.permissions.every((p) => hasPermission(p)));
  if (queries.length === 0) {
    return <Text>{t('common.forbidden')}</Text>;
  }
  const query = queries.find((q) => q.id === searchParams.get('query')) ?? queries[0];
  const options = queries.map((q) => ({ value: q.id, label: t(`xroadQuery.queries.${q.id}`) }));
  const conflicting = query.onlyOneGroup && touchedGroups(query, values).length > 1;
  const penalties =
    query.id === 'penalties' && outcome?.ok ? (outcome.result?.data as ValidPenaltiesResult | undefined) : undefined;

  const reset = () => {
    setOutcome(null);
    setFailed(false);
  };

  const setValue = (name: string, v: string) => {
    reset();
    setValues((prev) => ({ ...prev, [name]: v }));
  };

  const handleQuery = async () => {
    setLoading(true);
    reset();
    try {
      setOutcome(await runXroadQuery(query, values));
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field: XroadQueryField) => {
    const id = `xroadQuery-${field.name}`;
    const label = t(`xroadQuery.fields.${field.name}`);
    if (field.type === 'date') {
      return (
        <MaskedDateField
          key={`${query.id}-${field.name}`}
          id={id}
          label={label}
          monthYearSelectType="grid"
          selected={values[field.name] ? new Date(values[field.name]) : undefined}
          onSelect={(v) => setValue(field.name, toIsoDate(v))}
          placeholder={t('common.dateFieldPlaceholder')}
        />
      );
    }
    return (
      <TextField
        key={`${query.id}-${field.name}`}
        id={id}
        label={label}
        value={values[field.name] ?? ''}
        onChange={(v) => setValue(field.name, v)}
        input={field.maxLength ? { maxLength: field.maxLength } : undefined}
      />
    );
  };

  return (
    <Card className="mt-05">
      <Card.Content>
        <div className="card-main">
          <Heading element="h1">{t('xroadQuery.title')}</Heading>
        </div>
        <div className="form-grid-desktop">
          <Select
            id="xroadQuerySelect"
            label={t('xroadQuery.query')}
            options={options}
            value={options.find((o) => o.value === query.id) ?? null}
            onChange={(val) => {
              if (!val || Array.isArray(val)) return;
              reset();
              setValues({});
              setSearchParams({ query: (val as { value: string }).value });
            }}
          />
        </div>

        <Heading element="h2" className="mt-1">
          {t('xroadQuery.required')}
        </Heading>
        <Text>{t(query.onlyOneGroup ? 'xroadQuery.exactlyOneBlock' : 'xroadQuery.atLeastOneBlock')}</Text>
        {query.groups.map((group) => (
          <fieldset key={group.id} className="mt-1">
            <legend>{t(`xroadQuery.groups.${group.id}`)}</legend>
            <div className="form-grid-desktop">{group.fields.map(renderField)}</div>
          </fieldset>
        ))}

        {query.optional.length > 0 && (
          <>
            <Heading element="h2" className="mt-1">
              {t('xroadQuery.optional')}
            </Heading>
            <div className="form-grid-desktop">{query.optional.map(renderField)}</div>
          </>
        )}
        {query.id === 'mtrGoodRepute' && <Text className="mt-05">{t('xroadQuery.nysiisHint')}</Text>}

        {conflicting && (
          <Alert type="warning" size="small" className="mt-1">
            {t('xroadQuery.onlyOneBlockFilled')}
          </Alert>
        )}
        <Button type="button" className="mt-1" onClick={() => void handleQuery()} disabled={loading || !canSubmit(query, values)}>
          {t('xroadQuery.submit')}
        </Button>

        {failed && (
          <Alert type="danger" size="small" className="mt-1">
            {t('xroadQuery.failed')}
          </Alert>
        )}
        {outcome && (
          <>
            {!outcome.ok && (
              <Alert type="danger" size="small" className="mt-1">
                {`${t('xroadQuery.failed')} (HTTP ${outcome.status})`}
              </Alert>
            )}
            {penalties && <ValidPenaltiesResultView result={penalties} />}
            {outcome.result && (
              <RawBlock id="xroadQueryResult" title={t('xroadQuery.serviceAnswer')} text={JSON.stringify(outcome.result, null, 2)} />
            )}
            {outcome.raw && (
              <>
                <RawBlock id="xroadQueryJson" title={t('xroadQuery.rawJson')} text={JSON.stringify(outcome.raw.json, null, 2)} />
                {outcome.raw.xml ? (
                  <RawBlock id="xroadQueryXml" title={t('xroadQuery.rawXml')} text={outcome.raw.xml} />
                ) : (
                  <Alert type="info" size="small" className="mt-1">
                    {t('xroadQuery.noXml')}
                  </Alert>
                )}
              </>
            )}
          </>
        )}
      </Card.Content>
    </Card>
  );
}

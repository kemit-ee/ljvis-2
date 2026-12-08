import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Card, Heading, Select, Text, TextField } from '@tedi-design-system/react/tedi';
import { useAuth } from '../../../auth/AuthContext';
import { PERMISSIONS } from '../../../../constants/constants';
import { queryValidPenalties } from '../../../xroad/api';
import type { ValidPenaltiesResult } from '../../../xroad/types';
import { toIsoDate } from '../../../../hooks/dateUtils';
import { PUNISHMENT_REGISTER_PERMISSION } from '../../../control-forms/proceedingOutcome';
import { MaskedDateField } from '../../../control-forms/components/shared/MaskedDateField';
import { ValidPenaltiesResultView } from '../../../control-forms/components/ValidPenaltiesCard/ValidPenaltiesResultView';

type SubjectKind = 'natural' | 'legal';
type NaturalKind = 'ee' | 'foreign';

/**
 * Haldus > Isiku karistused: kehtivate karistuste päring e-toimikust (LeiaIsikuteKehtivadKaristused/v6)
 * ilma vormita. Kasutaja valib, kas päritakse füüsiline või juriidiline isik, ja täidab andmed ise:
 * Eesti isikul isikukood, välisriigi isikul ees- ja perekonnanimi ning sünniaeg, juriidilisel isikul
 * registrikood. Päring logitakse e-toimiku X-tee logisse, vormiga seost ei ole.
 */
export function PersonPenaltiesPage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const [kind, setKind] = useState<SubjectKind>('natural');
  const [naturalKind, setNaturalKind] = useState<NaturalKind>('ee');
  const [personalCode, setPersonalCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [registryCode, setRegistryCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [result, setResult] = useState<ValidPenaltiesResult | undefined>(undefined);

  if (!hasPermission(PUNISHMENT_REGISTER_PERMISSION) || !hasPermission(PERMISSIONS.XTEE_QUERY)) {
    return <Text>{t('common.forbidden')}</Text>;
  }

  const kindOptions = [
    { label: t('personPenalties.kindNatural'), value: 'natural' },
    { label: t('personPenalties.kindLegal'), value: 'legal' },
  ];
  const naturalOptions = [
    { label: t('personPenalties.naturalEe'), value: 'ee' },
    { label: t('personPenalties.naturalForeign'), value: 'foreign' },
  ];

  const params =
    kind === 'legal'
      ? { registryCode: registryCode.trim(), personalCode: '', firstName: '', lastName: '', birthDate: '' }
      : naturalKind === 'ee'
        ? { registryCode: '', personalCode: personalCode.trim(), firstName: '', lastName: '', birthDate: '' }
        : { registryCode: '', personalCode: '', firstName: firstName.trim(), lastName: lastName.trim(), birthDate };
  const complete =
    kind === 'legal'
      ? /^\d{8}$/.test(params.registryCode)
      : naturalKind === 'ee'
        ? /^\d{11}$/.test(params.personalCode)
        : !!(params.firstName && params.lastName && params.birthDate);

  const reset = () => {
    setResult(undefined);
    setError(false);
  };

  const handleQuery = async () => {
    if (!complete) return;
    setLoading(true);
    reset();
    try {
      setResult(await queryValidPenalties({ ...params, sourceType: 'person_penalties', sourceRecordId: '' }));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mt-05">
      <Card.Content>
        <div className="card-main">
          <Heading element="h1">{t('personPenalties.title')}</Heading>
        </div>
        <div className="form-grid-desktop">
          <Select
            id="personPenaltiesKind"
            label={t('personPenalties.kind')}
            options={kindOptions}
            value={kindOptions.find((o) => o.value === kind) ?? null}
            onChange={(val) => {
              reset();
              if (val && !Array.isArray(val)) setKind((val as { value: SubjectKind }).value);
            }}
          />
          {kind === 'natural' && (
            <Select
              id="personPenaltiesNaturalKind"
              label={t('personPenalties.naturalKind')}
              options={naturalOptions}
              value={naturalOptions.find((o) => o.value === naturalKind) ?? null}
              onChange={(val) => {
                reset();
                if (val && !Array.isArray(val)) setNaturalKind((val as { value: NaturalKind }).value);
              }}
            />
          )}
        </div>
        <div className="form-grid-desktop mt-1">
          {kind === 'legal' && (
            <TextField
              id="personPenaltiesRegistryCode"
              label={t('personPenalties.registryCode')}
              value={registryCode}
              onChange={(v) => {
                reset();
                setRegistryCode(v);
              }}
              input={{ maxLength: 8 }}
            />
          )}
          {kind === 'natural' && naturalKind === 'ee' && (
            <TextField
              id="personPenaltiesPersonalCode"
              label={t('personPenalties.personalCode')}
              value={personalCode}
              onChange={(v) => {
                reset();
                setPersonalCode(v);
              }}
              input={{ maxLength: 11 }}
            />
          )}
          {kind === 'natural' && naturalKind === 'foreign' && (
            <>
              <TextField
                id="personPenaltiesFirstName"
                label={t('personPenalties.firstName')}
                value={firstName}
                onChange={(v) => {
                  reset();
                  setFirstName(v);
                }}
              />
              <TextField
                id="personPenaltiesLastName"
                label={t('personPenalties.lastName')}
                value={lastName}
                onChange={(v) => {
                  reset();
                  setLastName(v);
                }}
              />
              <MaskedDateField
                id="personPenaltiesBirthDate"
                label={t('personPenalties.birthDate')}
                monthYearSelectType="grid"
                selected={birthDate ? new Date(birthDate) : undefined}
                onSelect={(v) => {
                  reset();
                  setBirthDate(toIsoDate(v));
                }}
                placeholder={t('common.dateFieldPlaceholder')}
              />
            </>
          )}
        </div>
        <Button type="button" className="mt-1" onClick={() => void handleQuery()} disabled={!complete || loading}>
          {t('validPenalties.queryButton')}
        </Button>
        {error && (
          <Alert type="danger" size="small" className="mt-1">
            {t('validPenalties.queryFailed')}
          </Alert>
        )}
        {result && <ValidPenaltiesResultView result={result} />}
      </Card.Content>
    </Card>
  );
}

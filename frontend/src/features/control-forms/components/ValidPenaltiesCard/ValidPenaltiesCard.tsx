import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Card, Heading, Select } from '@tedi-design-system/react/tedi';
import { useAuth } from '../../../auth/AuthContext';
import { queryValidPenalties } from '../../../xroad/api';
import type { ValidPenaltiesResult } from '../../../xroad/types';
import { formatDate } from '../../../../hooks/dateUtils';
import { PUNISHMENT_REGISTER_PERMISSION } from '../../proceedingOutcome';
import { parseDrivers } from '../EtoimikQueryCard/parseDrivers';
import { ValidPenaltiesResultView } from './ValidPenaltiesResultView';

export interface PenaltyCompany {
  name?: string | null;
  regCode?: string | null;
  countryCode?: string | null;
}

interface ValidPenaltiesCardProps {
  /** Vormil olevad füüsilised isikud (koondvormi `drivers` või TRAM-kaardi juht). */
  drivers: unknown;
  /** Vormil olev vedaja; päritav, kui registrikood on olemas. */
  company?: PenaltyCompany | null;
  /** Päringu allikas logis, nt 'compound_form' või 'tram_control_card'. */
  sourceType: string;
  /** Allikvormi kirje võti logis. */
  sourceRecordId: string | number;
}

interface Subject {
  label: string;
  value: string;
  params: { registryCode: string; personalCode: string; firstName: string; lastName: string; birthDate: string };
}

const EMPTY = { registryCode: '', personalCode: '', firstName: '', lastName: '', birthDate: '' };

/**
 * Isiku või ettevõtte kehtivad karistused e-toimikust (X-tee LeiaIsikuteKehtivadKaristused/v6),
 * mis asendab MISP2 karistusregistri päringu. Päritav subjekt valitakse rippmenüüst „Isik: …" või
 * „Ettevõte: …"; andmed tulevad avatud vormilt ja neid siin muuta ei saa. Eesti isikul on sisend
 * isikukood, välisriigi isikul ees- ja perekonnanimi ning sünniaeg, ettevõttel registrikood.
 * Midagi ei salvestata vormile.
 */
export function ValidPenaltiesCard({ drivers, company, sourceType, sourceRecordId }: ValidPenaltiesCardProps) {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const persons = parseDrivers(drivers);

  const subjects: Subject[] = persons.flatMap((p, i) => {
    const name = `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim() || t('etoimik.unnamedDriver');
    if (p.personalCodeEe) {
      return [{
        label: `${t('validPenalties.subjectPerson')}: ${name} (${t('validPenalties.personalCode')} ${p.personalCodeEe})`,
        value: `person-${i}`,
        params: { ...EMPTY, personalCode: p.personalCodeEe },
      }];
    }
    if (p.firstName && p.lastName && p.birthDate) {
      return [{
        label: `${t('validPenalties.subjectPerson')}: ${name} (${t('validPenalties.birthDate')} ${formatDate(p.birthDate)})`,
        value: `person-${i}`,
        params: { ...EMPTY, firstName: p.firstName, lastName: p.lastName, birthDate: p.birthDate },
      }];
    }
    return [];
  });
  const regCode = company?.regCode?.trim();
  if (regCode && (!company?.countryCode || company.countryCode === 'EE')) {
    subjects.push({
      label: `${t('validPenalties.subjectCompany')}: ${company?.name?.trim() || regCode} (${t('validPenalties.registryCode')} ${regCode})`,
      value: 'company',
      params: { ...EMPTY, registryCode: regCode },
    });
  }

  const [selected, setSelected] = useState<string | null>(subjects.length === 1 ? subjects[0].value : null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [result, setResult] = useState<ValidPenaltiesResult | undefined>(undefined);

  if (!hasPermission(PUNISHMENT_REGISTER_PERMISSION)) return null;
  if (subjects.length === 0) return null;

  const subject = subjects.find((s) => s.value === selected) ?? null;

  const handleQuery = async () => {
    if (!subject) return;
    setLoading(true);
    setError(false);
    setResult(undefined);
    try {
      setResult(
        await queryValidPenalties({ ...subject.params, sourceType, sourceRecordId: String(sourceRecordId) }),
      );
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-1">
      <Card.Content>
        <Heading element="h3" className="mb-1">
          {t('validPenalties.title')}
        </Heading>
        <Select
          id="validPenaltiesSubject"
          label={t('validPenalties.subject')}
          options={subjects.map(({ label, value }) => ({ label, value }))}
          value={subject ? { label: subject.label, value: subject.value } : null}
          onChange={(val) => {
            setResult(undefined);
            setSelected(val && !Array.isArray(val) ? (val as { value: string }).value : null);
          }}
        />
        <Button type="button" className="mt-1" onClick={() => void handleQuery()} disabled={!subject || loading}>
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

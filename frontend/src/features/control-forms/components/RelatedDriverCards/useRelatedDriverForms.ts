import { useEffect, useState } from 'react';
import { getRelatedDriverForms } from '../../api';
import type { Driver, RelatedDriverSubForm } from '../../types';

const EE_PERSONAL_CODE_REGEX = /^[1-6][0-9]{10}$/;
const DEBOUNCE_MS = 500;

export type RelatedState =
  | { status: 'idle' | 'loading' | 'error' }
  | { status: 'done'; rows: RelatedDriverSubForm[] };

/**
 * Otsib, kui isik on tuvastatud: ees- ja perekonnanimi ning lisaks isikukood või sünniaeg
 * (rahvastikuregistri otsing täidab need isikukoodi järgi).
 */
export function useRelatedDriverForms(
  driver: Partial<Driver> | undefined,
  excludeFormKey: string,
  enabled: boolean,
): RelatedState {
  const code = driver?.personalCodeEe?.trim() ?? '';
  const personalCodeEe = EE_PERSONAL_CODE_REGEX.test(code) ? code : '';
  const personalCodeForeign = driver?.personalCodeForeign?.trim() ?? '';
  const firstName = driver?.firstName?.trim() ?? '';
  const lastName = driver?.lastName?.trim() ?? '';
  const birthDate = driver?.birthDate?.slice(0, 10) ?? '';

  const identified =
    enabled &&
    !!firstName &&
    !!lastName &&
    !!(personalCodeEe || personalCodeForeign || birthDate);
  const key = identified
    ? JSON.stringify({ personalCodeEe, personalCodeForeign, firstName, lastName, birthDate, excludeFormKey })
    : '';

  const [result, setResult] = useState<{ key: string; state: RelatedState }>({
    key: '',
    state: { status: 'idle' },
  });

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      getRelatedDriverForms(JSON.parse(key))
        .then((rows) => {
          if (!cancelled) setResult({ key, state: { status: 'done', rows } });
        })
        .catch(() => {
          if (!cancelled) setResult({ key, state: { status: 'error' } });
        });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key]);

  if (!key) return { status: 'idle' };
  // Vana isiku tulemust uue andmete juures ei näidata.
  return result.key === key ? result.state : { status: 'loading' };
}

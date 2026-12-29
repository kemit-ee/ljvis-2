import {
  getCompoundForm,
  getDriveRestFormByCompoundFormKey,
  searchForms,
} from '../../api';
import type { DriveRestForm, Violation } from '../../types';
import {
  VIOLATION_FIELDS,
  toViolations,
  type CarrierPenaltyFormValues,
} from './carrierPenaltyValues';

export interface CompoundPrefill {
  values: Partial<CarrierPenaltyFormValues>;
  /** Mõnda juhi või meeskonnaliikme alamvormi ei õnnestunud lugeda, rikkumised võivad puududa. */
  incomplete: boolean;
}

const mergeViolations = (lists: Violation[][]): Violation[] => {
  const byCode = new Map<string, Violation>();
  lists.flat().forEach((v) => {
    // Vanas vormingus real võib kood puududa; sellist rikkumist vormile üle ei kanta.
    if (v.violationCode && String(v.isDetected) !== 'false' && !byCode.has(v.violationCode)) {
      byCode.set(v.violationCode, {
        violationCode: v.violationCode,
        severityCode: v.severityCode,
        isDetected: 'true',
      });
    }
  });
  return [...byCode.values()];
};

/**
 * Otsib PPA koondkontrollkaardi vorminumbri järgi ja teeb sellest vormi eeltäite: vedaja, sõiduk,
 * kontrolli kuupäev ning juhi ja meeskonnaliikme vormi sõidu- ja puhkeaja rikkumised.
 * `placeName` teeb maakonna ja linna klassifikaatori võtmest nime (Eesti ettevõttel on vormil võti).
 * Tagastab null, kui täpselt selle numbriga kaarti ei leidu või kasutaja seda ei näe.
 */
export async function loadCompoundPrefill(
  formNumber: string,
  placeName: (value?: string) => string,
): Promise<CompoundPrefill | null> {
  // Kuvatav number võib olla kujul „number/versioon"; otsing käib numbri järgi.
  const typed = formNumber.trim();
  const candidates = [typed, typed.replace(/\/\d+$/, '')];
  let formKey: number | null = null;
  for (const number of new Set(candidates)) {
    if (!number) continue;
    const { content } = await searchForms({
      page: '1',
      pageSize: '20',
      formType: 'compound',
      formNumber: number,
    });
    const hit = content.find(
      (r) => r.status !== 'deleted' && r.formNumber?.toLowerCase() === number.toLowerCase(),
    );
    if (hit) {
      formKey = hit.formKey;
      break;
    }
  }
  if (formKey == null) return null;

  const compound = await getCompoundForm(formKey);
  if (!compound) return null;

  const results = await Promise.allSettled([
    getDriveRestFormByCompoundFormKey('driver', formKey),
    getDriveRestFormByCompoundFormKey('teammate', formKey),
  ]);
  const subForms = results.flatMap((r) =>
    r.status === 'fulfilled' && r.value ? [r.value as DriveRestForm] : [],
  );

  const values: Partial<CarrierPenaltyFormValues> = {
    compoundFormKey: String(formKey),
    compoundFormNumber: compound.formNumber,
    controlDate: compound.controlDate ?? '',
    vehicleRegNr: compound.vehicleRegNr ?? '',
    companyName: compound.companyName ?? '',
    companyRegCode: compound.companyRegCode ?? '',
    companyCountryCode: compound.companyCountryCode ?? '',
    companyAddress: [
      compound.companyAddressLine1,
      placeName(compound.companyCity),
      placeName(compound.companyCounty),
      compound.companyPostalCode,
    ]
      .filter(Boolean)
      .join(', '),
  };
  VIOLATION_FIELDS.forEach((field) => {
    values[field] = mergeViolations(subForms.map((f) => toViolations(f[field])));
  });

  return { values, incomplete: results.some((r) => r.status === 'rejected') };
}

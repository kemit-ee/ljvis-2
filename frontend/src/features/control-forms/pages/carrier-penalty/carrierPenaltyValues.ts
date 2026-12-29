import type { CarrierPenaltyForm, CarrierPenaltyViolationField, Violation } from '../../types';

export const VIOLATION_FIELDS: CarrierPenaltyViolationField[] = [
  'violations5612006',
  'violations1652014',
  'violations200215',
  'violations5932008',
  'violations20201057',
];

export interface CarrierPenaltyFormValues extends Record<CarrierPenaltyViolationField, Violation[]> {
  subjectType: string;
  punishedPersonIdCode: string;
  punishedPersonFirstName: string;
  punishedPersonLastName: string;
  punishedPersonBirthDate: string;
  companyName: string;
  companyRegCode: string;
  companyCountryCode: string;
  companyAddress: string;
  companyLicenceNumber: string;
  compoundFormKey: string;
  compoundFormNumber: string;
  controlDate: string;
  vehicleRegNr: string;
  violationStartDate: string;
  violationEndDate: string;
  proceedingType: string;
  proceedingReferenceNumber: string;
  proceedingStartDate: string;
  proceedingOfficerName: string;
  proceedingUnit: string;
  notes: string;
  enforcementDecision: string;
  proceedingClosureBasis: string;
}

/** Rikkumiste loend tuleb API-st massiivi või JSON-tekstina (alamvormid, arhiveeritud versioon). */
export const toViolations = (value: unknown): Violation[] => {
  if (Array.isArray(value)) return value as Violation[];
  if (typeof value !== 'string' || !value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as Violation[]) : [];
  } catch {
    return [];
  }
};

const text = (value: unknown) => (value == null ? '' : String(value));

export const toFormValues = (form?: CarrierPenaltyForm | null): CarrierPenaltyFormValues => ({
  subjectType: form?.subjectType ?? 'legal_person',
  punishedPersonIdCode: text(form?.punishedPersonIdCode),
  punishedPersonFirstName: text(form?.punishedPersonFirstName),
  punishedPersonLastName: text(form?.punishedPersonLastName),
  punishedPersonBirthDate: text(form?.punishedPersonBirthDate),
  companyName: text(form?.companyName),
  companyRegCode: text(form?.companyRegCode),
  companyCountryCode: text(form?.companyCountryCode),
  companyAddress: text(form?.companyAddress),
  companyLicenceNumber: text(form?.companyLicenceNumber),
  compoundFormKey: text(form?.compoundFormKey),
  compoundFormNumber: text(form?.compoundFormNumber),
  controlDate: text(form?.controlDate),
  vehicleRegNr: text(form?.vehicleRegNr),
  violationStartDate: text(form?.violationStartDate),
  violationEndDate: text(form?.violationEndDate),
  violations5612006: toViolations(form?.violations5612006),
  violations1652014: toViolations(form?.violations1652014),
  violations200215: toViolations(form?.violations200215),
  violations5932008: toViolations(form?.violations5932008),
  violations20201057: toViolations(form?.violations20201057),
  proceedingType: text(form?.proceedingType),
  proceedingReferenceNumber: text(form?.proceedingReferenceNumber),
  proceedingStartDate: text(form?.proceedingStartDate),
  proceedingOfficerName: text(form?.proceedingOfficerName),
  proceedingUnit: text(form?.proceedingUnit),
  notes: text(form?.notes),
  enforcementDecision: text(form?.enforcementDecision),
  proceedingClosureBasis: text(form?.proceedingClosureBasis),
});

export const isNaturalPerson = (subjectType: string) => subjectType !== 'legal_person';

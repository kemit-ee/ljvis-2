import type { NcrMessage } from '../erru/types';
export interface FormAttachment {
  id: string;
  formNumber?: string;
  fileName: string;
  s3Key?: string;
  status?: string;
  createdAt?: string;
  createdBy?: string;
}

export interface ControlsMatrixRow {
  /** classifier_value_key of a TRANSPORT_TYPE classifier value. */
  transportClass: number;
  analogRecorderDrivers?: number;
  digitalRecorderDrivers?: number;
  smartRecorderDrivers?: number;
  analogRecorderWorkDays?: number;
  digitalRecorderWorkDays?: number;
  smartRecorderWorkDays?: number;
}

export interface ViolationEntry {
  /** classifier_value_key values within the DRIVING_VIOLATION classifier. */
  level1ValueKey: number;
  level2ValueKey: number;
  level3ValueKey?: number;
  quantity: number;
}

export interface LabourInspectionForm {
  id?: string | number;
  /** Immutable core act number, format ti-AAAA-NNNNN (no /V suffix — see `version`). */
  formNumber?: string;
  /** The /V display suffix of the act number; join as `${formNumber}/${version}` for display. */
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status?: string;
  inspectorName: string;
  inspectionDate: string;
  externalInspectionId?: string;
  inspectionType: string;
  companyName: string;
  companyRegCode: string;
  vehicleCount?: string;
  totalDriversCount?: string;
  controlsMatrix?: ControlsMatrixRow[];
  prescriptionComposed?: boolean;
  punishedPersonIdCode?: string;
  punishedPersonFirstName?: string;
  punishedPersonLastName?: string;
  proceedingReferenceNumber?: string;
  enforcementDecision?: string;
  proceedingClosureBasis?: string;
  violations?: ViolationEntry[];
  createdBy?: string;
}

export type CarrierPenaltyViolationField =
  | 'violations5612006'
  | 'violations1652014'
  | 'violations200215'
  | 'violations5932008'
  | 'violations20201057';

/** Juriidilise isiku rikkumise vorm (juriidiline isik, veokorraldusjuht või tegevjuht); üks karistatav vormi kohta. */
export interface CarrierPenaltyForm
  extends Partial<Record<CarrierPenaltyViolationField, Violation[]>> {
  id?: string | number;
  formNumber?: string;
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status?: string;
  /** legal_person | transport_manager | executive */
  subjectType: string;
  punishedPersonIdCode?: string | null;
  punishedPersonFirstName?: string | null;
  punishedPersonLastName?: string | null;
  punishedPersonBirthDate?: string | null;
  companyName: string;
  companyRegCode: string;
  companyCountryCode?: string | null;
  companyAddress?: string | null;
  companyLicenceNumber?: string | null;
  compoundFormKey?: string | null;
  compoundFormNumber?: string | null;
  controlDate?: string | null;
  vehicleRegNr?: string | null;
  violationStartDate?: string | null;
  violationEndDate?: string | null;
  proceedingType?: string | null;
  proceedingReferenceNumber?: string | null;
  proceedingStartDate?: string | null;
  proceedingOfficerName?: string | null;
  proceedingUnit?: string | null;
  notes?: string | null;
  enforcementDecision?: string | null;
  proceedingClosureBasis?: string | null;
  createdBy?: string;
}

export interface FormSnapshot {
  snapshotId: number;
  version: number;
  status: string;
  createdAt: string;
  createdBy: string;
  orgName: string;
}

export interface ControlForm {
  labelKey: string;
  route: string;
  hasParent: boolean;
  parentKey?: string;
  typeParam?: string;
}

export interface ForeignViolationFormViolation {
  /** EU 1071/2009 violation code, e.g. "MSI101", "VSI819", "SI912". */
  code: string;
  sanctionCode?: string;
  /** Sama rikkumise ülejäänud karistused, kui neid määrati mitu. */
  additionalSanctionCodes?: string[];
  /** ERRU penaltyTypeRequested koodid (101, 301–307), mida välisriik taotles. */
  requestedPenaltyCodes?: string[];
  sanctionNotes?: string;
  recommendedMeasureCode?: string;
  recommendedMeasureNotes?: string;
}

export interface NotificationHistoryEntry {
  type: string;
  sentAt: string;
  status: string;
  recipientAddress?: string;
}

export type NcrSource = Pick<
  NcrMessage,
  | 'businessCaseId'
  | 'sentAt'
  | 'ncrFrom'
  | 'originatingAuthority'
  | 'requestSource'
  | 'requestPurpose'
  | 'transportUndertakingName'
  | 'communityLicenceNumber'
  | 'vehicleRegistrationNumber'
  | 'vehicleRegistrationCountry'
  | 'checkResult'
  | 'checkDate'
  | 'minorInfringement'
  | 'seriousInfringements'
>;

export interface ForeignViolationForm {
  id?: string;
  formNumber: string;
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status?: string;
  reportingCountryCode: string;
  reportingAuthority: string;
  inspectionCountryCode?: string;
  inspectionDate: string;
  inspectionTime?: string;
  inspectionAddressLine1?: string;
  inspectionAddressLine2?: string;
  inspectionRegion?: string;
  inspectionCity?: string;
  companyRegCode?: string;
  companyName?: string;
  companyCountryCode?: string;
  companyAddressLine1?: string;
  companyAddressLine2?: string;
  companyCity?: string;
  companyPostalCode?: string;
  driverFirstName?: string;
  driverLastName?: string;
  vehicleRegNr?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleCountryCode?: string;
  vehicleVin?: string;
  vehicleFirstRegistration?: string;
  vehicleBodyType?: string;
  licenceCopyNumber?: string;
  violationDescription?: string;
  minorViolationsCount?: string;
  sanctionCode: string;
  sanctionNotes?: string;
  additionalSanctionCodes?: string[];
  violations?: ForeignViolationFormViolation[];
  recommendedMeasureCode: string;
  recommendedMeasureNotes?: string;
  notes?: string;
  dataEntryDate: string;
  klimClarificationDate?: string;
  carrierExplanationDate?: string;
  penaltyValidUntil?: string;
  penaltyExpiredOrProcessed?: boolean;
  akvkNextMeetingDate?: string;
  commissionLastDecisionDate?: string;
  adminProcedureDecision?: string;
  foreignAuthorityProposal?: boolean;
  notifyCarrier?: boolean;
  notifyLaborInspector?: boolean;
  notificationHistory?: NotificationHistoryEntry[];
  carrierRegistryEmail?: string;
  erruNcrMessageKey?: number | null;
  /** NCR-teade, millest kaart loodi, saabunud kujul (ainult kuvamiseks). */
  ncrSource?: NcrSource | null;
  inspectorFirstName: string;
  inspectorLastName: string;
  inspectorOrganisationId: string;
  inspectorUnit: string;
  inspectorProfession: string;
}

export type Trailer = {
  regNr: string;
  countryCode: string;
  make: string;
  model: string;
  vin: string;
  firstRegistration: string;
  bodyType: string;
  categoryCode: string;
  categoryOther: string;
};

export type Driver = {
  personalCodeEe: string;
  firstName: string;
  lastName: string;
  citizenshipCode: string;
  personalCodeForeign: string;
  birthDate: string;
};

export interface CompoundForm {
  id?: string;
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  formNumber: string;
  status?: string;
  controlCountryCode?: string;
  address?: string;
  road?: string;
  roadOther?: string;
  kilometer?: string;
  county?: string;
  city?: string;
  controlDate?: string;
  controlTime?: string;
  road_type?: string;
  vehicleRegNr?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleCountryCode?: string;
  vehicleVin?: string;
  vehicleFirstRegistration?: string;
  vehicleBodyType?: string;
  vehicleCategoryCode?: string;
  vehicleCategoryOther?: string;
  vehicleMileage?: string;
  roadTaxStatus?: string;
  roadTaxNotes?: string;
  trailers?: Trailer[];
  companyRegCode?: string;
  companyName?: string;
  companyCountryCode?: string;
  companyCounty?: string;
  companyCity?: string;
  companyAddressLine1?: string;
  companyPostalCode?: string;
  companyOwnerFirstName?: string;
  companyOwnerLastName?: string;
  companyActivityLicenceCopyNumber?: string;
  drivers?: Driver[];
  /** TRAM kontrollkaart: „Ei ole asjakohane" — autojuhi nimi ei ole kohustuslik. */
  driverNotApplicable?: boolean;
  inspectorFirstName?: string;
  inspectorLastName?: string;
  inspectorOrganisationId?: string;
  inspectorUnit?: string;
  inspectorProfession?: string;
}

/**
 * ADR-002: TRAM kontrollkaart on üks olem — üldosa (CompoundForm-kujuline) +
 * sõidukijuhi kontrolli sisu ühel vormil.
 */
export interface TramControlCard
  extends CompoundForm,
    Partial<DriveRestForm> {
  controlYear?: number;
  files?: unknown[] | string;
  /** Ainult öine e-Toimiku sünkroon kirjutab. Kirjutuskaitstud. */
  enforcementDecision?: string;
  proceedingClosureBasis?: string;
}

export interface DriveRestForm {
  id?: string;
  compoundFormKey?: number;
  subFormNumber?: string;
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  templateVersion?: number;
  status?: string;
  selectionStatus?: string;
  transportType?: string;
  transportEmptyRun?: boolean;
  transportNature?: string;
  transportNatureExempt?: boolean;
  transportClasses?: TransportClass[];
  cabotageViolations?: CabotageViolation[];
  resultType?: string;
  additionalMeasure?: string;
  proceedingType?: string;
  proceedingReferenceNumber?: string;
  documentChecks?: DocumentCheck[];
  otherDocuments?: OtherDocument[];
  spApplicability?: string;
  tachographTypeCode?: string;
  tachographDataNotDownloaded?: boolean;
  tachographNotes?: string;
  checkedDaysCount?: string;
  workDaysCount?: string;
  otherActivityDaysCount?: string;
  violations5612006?: Violation[];
  violations1652014?: Violation[];
  violations200215?: Violation[];
  violations5932008?: Violation[];
  violations20201057?: Violation[];
  massDimensionNonCompliant?: boolean;
  massDimensionMeasurements?: MassDimensionMeasurement[];
  atpViolationFound?: string;
  atpViolationDescription?: string;
  erruPoints?: ErruPoint[];
  enforcementDecision?: string;
  proceedingClosureBasis?: string;
  notes?: string;
  liiniNumber?: string;
  liiniNimetus?: string;
  /** Meeskonnaliikme andmed (ainult teammate-vormil, kirjutuskaitstud — võetakse koondvormi plokist) */
  personCodeEe?: string;
  personFirstName?: string;
  personLastName?: string;
  personCitizenshipCode?: string;
  personCodeForeign?: string;
  personBirthDate?: string;
}

export type TransportClass = {
  classCode: string;
  className: string;
};

export type CabotageViolation = {
  violationCode: string;
  severityCode: string;
};

export type DocumentCheck = {
  documentCode: string;
  documentName: string;
  severityCode: string;
  violationCode: string;
  level2Code?: string;
  level2Name?: string;
  level3Code?: string;
  level3Name?: string;
};

export type OtherDocument = {
  documentCode: string;
  documentName: string;
  result: string;
  notes: string;
};

export type Violation = {
  violationCode: string;
  severityCode: string;
  isDetected: string;
};

export type ErruPoint = {
  erru_code: string;
  severity_category: 'MSI' | 'VSI' | 'SI';
  source_type: 'auto_from_violation' | 'manual';
};

export interface CheckEntry {
  level1Code: string;
  level1Name: string;
  level2Code: string;
  level2Name: string;
  level2Description: string;
  level3Code: string;
  level3Name: string;
  severity: string;
  note?: string;
  documentCode?: string;
  documentName?: string;
  severityCode?: string;
  violationCode?: string;
  articleDirective?: string;
}

export type MassDimensionMeasurement = {
  measurementType: string;
  axleNumber: string;
  actualValue: string;
  allowedValue: string;
  excessValue: string;
};

/** LJVIS2-72: shared "vehicle" | "trailer" technical roadworthiness check sub-form. */
export type TechnicalCheckVariant = 'vehicle' | 'trailer';

/** Legacy 3-way status, kept only to read old saved snapshots (see
 *  normalizePartSummary in useTechnicalCheckForm.ts) — no longer written. */
export type PartSummaryStatus = 'not_checked' | 'checked' | 'non_compliant';

export type PartSummaryEntry = {
  /** TECHNICAL_CHECK level-1 classifier value code, e.g. "CAA_1". */
  partCode: string;
  /** Kontrollitud. Forced true whenever hasDefect is true (LJVIS2-72 15
   *  ettepanekut p2: a recorded defect implies the part was checked, and
   *  removing the defect does not revert this — the EL aruanne needs the
   *  full "Kontrollitud" picture). */
  checked: boolean;
  /** Ei vasta nõuetele — true when at least one defect is recorded for this
   *  part in partsDefects. */
  hasDefect: boolean;
};

export type PartSeverity = 'VO' | 'OV' | 'EOV';

export type PartDefectEntry = {
  partCode: string;
  /** TECHNICAL_CHECK level-2 classifier value code, e.g. "CAA_1.1". */
  defectCode: string;
  severity: PartSeverity;
};

export interface TechnicalCheckForm {
  id?: string;
  compoundFormKey?: number;
  subFormNumber?: string;
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status?: string;
  partsSummary?: PartSummaryEntry[];
  partsDefects?: PartDefectEntry[];
  resultType?: string;
  resultTransportInterruption?: boolean;
  /** Autovedu on katkestatud AutoVS § 51 lg 3 p 1 alusel — sõltumatu
   *  lisameede, kuvatakse menetluse liigi sektsiooni juures (15 ettepanekut p6). */
  transportInterruptionAutovs5131?: boolean;
  /** "Muu meede" — sõltumatu lisameede paralleelselt result_type raadionupuga
   *  (nt punkti 10, veose kinnitamine, rikke korral, mis ise result_type'i ei
   *  eskaleeri). Sisselülitamine avab väärteomenetluse ja veo katkestamise
   *  andmeväljad, mõjutamata resultType salvestatud väärtust. */
  otherMeasure?: boolean;
  eraYvMntRegnr?: boolean;
  eraYvMntVintin?: boolean;
  eraYvMntAxles?: boolean;
  eraYvMntPlaces?: boolean;
  eraYvMntRebuilt?: boolean;
  proceedingType?: string;
  proceedingReferenceNumber?: string;
  violations?: string[];
  notes?: string;
  extraordinaryInspectionDate?: string;
  enforcementDecision?: string;
  proceedingClosureBasis?: string;
  trailerRegNr?: string;
  createdBy?: string;
}

export interface TechnicalCheckFormListItem {
  id: number;
  subFormNumber: string;
  version: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status: string;
  resultType: string;
}

/** LJVIS2-74: autoveo katkestamise kontrollvorm (transport-interruption / kv_form) sub-form. */
export interface TransportInterruptionForm {
  id?: string;
  compoundFormKey?: number;
  subFormNumber?: string;
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status?: string;
  headerText?: string;
  residenceCountry?: string;
  residenceRegion?: string;
  residenceCity?: string;
  residenceAddressLine?: string;
  residencePostalCode?: string;
  interruptionReason?: string;
  legalBases?: string[];
  terminationCondition?: string;
  personApplications?: string;
  createdBy?: string;
}

export interface TransportInterruptionFormListItem {
  id: number;
  subFormNumber: string;
  version: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status: string;
}

/** LJVIS2-141: ADR (ohtlik veos) kontrollvormi alamvorm. */
export type AdrDriverAssistant = {
  personalCodeEe?: string;
  personalCodeForeign?: string;
  firstName?: string;
  lastName?: string;
  citizenshipCode?: string;
  birthDate?: string;
};

export type AdrAddress = {
  countryCode?: string;
  county?: string;
  city?: string;
  street?: string;
  postalCode?: string;
};

export type DangerousGoodEntry = {
  unNumber: string;
  packagingGroup: string;
  quantity: string;
  unitCode: string;
};

/** Kliimaministri määruse (RT I, 16.06.2026, 11) lisa 1 rikkumiste plokk. */
export type AdrInspectionStatus = '' | 'C' | 'NC' | 'NA';
export type AdrRiskCategory = 'I' | 'II' | 'III';
export type AdrParticipant = 'Ci' | 'C' | 'Ce' | 'L' | 'P' | 'F' | 'To' | 'U';
export type AdrRegSeverity = 'MSI' | 'VSI' | 'SI';

/** Üks tuvastatud rikkumine kontrollkaardi punkti / muu rikkumise all. */
export type AdrInfringementRecord = {
  riskCategory: '' | AdrRiskCategory;
  adrReference: string;
  responsibleParticipants: AdrParticipant[];
  /** Ametlik rikkumise kood määruse lisa 2 riskikategooriate tabelist (nt 'VSI 856') | 'NONE' | null (aktiivne ainult kui responsibleParticipants sisaldab 'C'). */
  reg2016403Code: string | null;
  /** Tuletatud reg2016403Code-ist; hoitakse riskCategory-st eraldi. */
  reg2016403Severity: AdrRegSeverity | null;
  /** Selle rikkumiskirje märkused; koondatakse kontrollkaardi märkuste välja. */
  notes: string;
};

/** Üks kontrollkaardi punkt (P12–P27) koos selle all olevate rikkumiskirjetega. */
export type AdrCheckpointEntry = {
  checkpointCode: string;
  inspectionStatus: AdrInspectionStatus;
  notCheckedReason?: string;
  infringementDetected: boolean;
  records: AdrInfringementRecord[];
};

/** §4.10 "Muu rikkumine" — sama kuju, kuid punkti asemel vabatekst-pealkiri. */
export type AdrOtherInfringementEntry = {
  title: string;
  inspectionStatus: AdrInspectionStatus;
  notCheckedReason?: string;
  infringementDetected: boolean;
  records: AdrInfringementRecord[];
};

export interface AdrForm {
  id?: string;
  compoundFormKey?: number;
  subFormNumber?: string;
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status?: string;
  driverAssistant?: AdrDriverAssistant;
  driverAdrCertificateNumber?: string;
  crewAdrCertificateNumber?: string;
  assistantAdrCertificateNumber?: string;
  lastLoadAddress?: AdrAddress;
  lastLoadDate?: string;
  nextLoadAddress?: AdrAddress;
  dangerousGoods?: DangerousGoodEntry[];
  exemptionApplied?: boolean;
  exemptionAdrProvision?: string;
  exemptionNotes?: string;
  containerTypes?: string[];
  infringements?: AdrCheckpointEntry[];
  otherInfringements?: AdrOtherInfringementEntry[];
  drivingBanApplied?: boolean;
  transportInterruptionApplied?: boolean;
  resultType?: string;
  proceedingType?: string;
  proceedingReferenceNumber?: string;
  correctiveMeasures?: string[];
  sealOpened?: boolean;
  sealOpenedDate?: string;
  sealInstalledDate?: string;
  notes?: string;
  /** Kirjutuskaitstud koond kõigi rikkumiskirjete märkustest (tuletatud infringements/otherInfringements väljadest). */
  infringementNotesSummary?: string;
  enforcementDecision?: string;
  proceedingClosureBasis?: string;
  createdBy?: string;
}

export interface AdrFormListItem {
  id: number;
  subFormNumber: string;
  version: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status: string;
  resultType: string;
}

/** LJVIS2-136: hea maine vorm (veokorraldusjuhi hea maine nõudele mittevastavus). Independent form — no parent compound form. */
export interface GoodReputeForm {
  /** Read-only provenance supplied by the server. */
  legacyImport?: boolean;
  id?: string | number;
  /** Immutable core form number, format mv-AAAA-NNNNN (no /V suffix — see `version`). */
  formNumber?: string;
  version?: number;
  /** Rea järjekorranumber vormivõtme sees; optimistliku luku jaoks (formRevisions.ts). */
  revision?: number | null;
  status?: string;
  personalCode: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  placeOfBirth?: string;
  certificateNumber: string;
  certificateIssueDate: string;
  certificateCountryCode: string;
  fitnessStatus: string;
  unfitFromDate?: string;
  unfitUntilDate?: string;
  createdBy?: string;
}

export interface FormSearchRow {
  formType: string;
  formKey: number;
  compoundFormKey: number | null;
  formNumber: string;
  status: string;
  mainDate: string | null;
  county: string | null;
  vehicleRegNr: string | null;
  companyRegCode: string | null;
  companyName: string | null;
  driverSearch: string | null;
  inspectorOrgId: string | null;
  inspectorName: string | null;
  hasViolation: boolean;
  /** Total row count of the full result set (window COUNT), present on every row. */
  total?: number;
}

/**
 * Eksporditud vormi viimane versioon: `data` on kõigi veergudega JSON-tekst.
 * Alamvormi puhul on `parent` selle koondvormi viimane versioon (sõiduk, haagis, juhid, ettevõte).
 */
export interface FormSearchExportRow {
  formType: string;
  formKey: number;
  data: string;
  parent?: string | null;
}

export interface FormSearchFilters {
  dateFrom: string;
  dateTo: string;
  formType: string;
  formNumber: string;
  vehicleRegNr: string;
  companyRegCode: string;
  companyName: string;
  driver: string;
  county: string;
  /** '' = all, 'ee' = Estonian carrier, 'foreign' = foreign carrier */
  carrierOrigin: string;
  /** '' = any, 'true' = has violation, 'false' = no violation */
  hasViolation: string;
  status: string;
  /** VR only - reporting country code, exact match */
  vrReportingCountryCode: string;
  /** VR only - applied sanction code, exact match */
  vrSanctionCode: string;
}

/** Üks rida päringust related-by-person: isiku varasema koondkaardi kinnitatud alamvorm. */
export interface RelatedDriverSubForm {
  compoundFormKey: number;
  compoundFormNumber: string | null;
  compoundStatus: string;
  controlDate: string | null;
  formType: string;
  formKey: number;
  formNumber: string | null;
  status: string;
  hasViolation: boolean;
}

export interface RelatedDriverQuery {
  personalCodeEe: string;
  personalCodeForeign: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  excludeFormKey: string;
}

export interface XRoadCompany {
  registryCode: string;
  companyName: string;
  legalForm?: string;
  status: string;
  statusText: string;
  /** Full normalized address (street + city + county), e.g. for free-text fields. */
  address: string;
  /** Street/house part only, e.g. "Uus-Volta tn 9/1-1" (ADS `asukoht_ettevotja_aadressis`). */
  street: string;
  /** EHAK name hierarchy from finest to coarsest, e.g. "Põhja-Tallinna linnaosa, Tallinn, Harju maakond". */
  city: string;
  postalCode: string;
}

export interface XRoadPerson {
  personalCode: string;
  firstName: string;
  lastName: string;
  citizenshipCode?: string;
  citizenshipName?: string;
  dateOfBirth?: string;
  personStatus?: string;
}

export interface XRoadAssociatedPerson {
  personType: 'F' | 'J';
  role: string;
  roleText: string;
  firstName?: string;
  nameOrBusinessName: string;
  identityCode: string;
  startDate?: string;
  endDate?: string;
  status?: string;
}

export interface XRoadVehicle {
  registrationNumber: string;
  registrationCountryCode: string;
  make?: string;
  model?: string;
  vin?: string;
  bodyType?: string;
  categoryCode?: string;
  firstRegistrationDate?: string;
}

/**
 * LJVIS2-56: e-Toimik AnnaIsikuKvalifikatsioonid — väärteomenetluse
 * kvalifikatsiooni andmed. Nesting mirrors the SOAP response 1:1
 * (proceedings -> actions -> participants -> sanctions ->
 * convictionPoints -> qualificationParagraphs); field names are the
 * English translations applied server-side (see kvalifikatsioonid.yml).
 */
export interface EtoimikLegalBasis {
  objectId?: number;
  codexCode?: number;
  typeCode?: number;
  paragraph?: string;
  paragraphPrim?: string;
  subsection?: string;
  subsectionPrim?: string;
  point?: string;
  pointPrim?: string;
  text?: string;
  shortText?: string;
  validFrom?: string;
  validTo?: string;
  chapterNumber?: string;
  chapterNameCode?: number;
  sectionNumber?: string;
  sectionNameCode?: number;
  divisionNumber?: string;
  divisionNameCode?: number;
}

export interface EtoimikPerson {
  objectId?: number;
  personalCode?: string;
  lastName?: string;
  firstName?: string;
  foreignCodes?: string;
}

export interface EtoimikConvictionPoint {
  objectId?: number;
  verdictCode?: number;
  verdictDate?: string;
  startDate?: string;
  endDate?: string;
  closureDate?: string;
  reference?: string;
  clientSystemId?: string;
  qualificationParagraphs: EtoimikLegalBasis[];
}

export interface EtoimikSanction {
  objectId?: number;
  typeCode?: number;
  subTypeCode?: number;
  subSubTypeCode?: number;
  convictionPoints: EtoimikConvictionPoint[];
}

export interface EtoimikParticipant {
  person: EtoimikPerson;
  sanctions: EtoimikSanction[];
}

export interface EtoimikAction {
  objectId?: number;
  typeCode?: number;
  subTypeCode?: number;
  legalBasis: EtoimikLegalBasis[];
  participants: EtoimikParticipant[];
}

export interface EtoimikProceeding {
  objectId?: number;
  proceedingNumber?: string;
  actions: EtoimikAction[];
}

export interface EtoimikCase {
  objectId?: number;
  typeCode?: number;
  caseNumber?: string;
  proceedings: EtoimikProceeding[];
}

/**
 * E-toimik LeiaIsikuteKehtivadKaristused/v6 — isiku kehtivad karistused
 * (asendab MISP2 karistusregistri päringu). Väljanimed on tõlgitud serveris,
 * vt DSL/Ruuter/ljvis/POST/v1/xroad/etoimik/kehtivad-karistused.yml.
 * `*Name` väljad tulevad e-toimiku klassifikaatoritest; kui klassifikaatorite
 * päring ebaõnnestus (`classifiersResolved: false`), on need null ja UI näitab koode.
 */
export interface PenaltyQualification {
  codexCode?: number | null;
  paragraph?: string | null;
  subsection?: string | null;
  point?: string | null;
  text?: string | null;
  shortText?: string | null;
  /** Serveris koostatud nimi, nt "LS § 217 lg 1". */
  label?: string | null;
}

export interface PenaltyReceipt {
  date?: string | null;
  paidDate?: string | null;
  amount?: number | null;
  currencyCode?: number | null;
  currencyName?: string | null;
}

export interface PenaltyBasics {
  typeCode?: number | null;
  typeName?: string | null;
  subTypeCode?: number | null;
  subTypeName?: string | null;
  amount?: number | null;
  currencyCode?: number | null;
  currencyName?: string | null;
  dayRates?: number | null;
  durationYears?: number | null;
  durationMonths?: number | null;
  durationDays?: number | null;
  durationHours?: number | null;
}

export interface PenaltyObligation {
  decisionDate?: string | null;
  decisions?: { number?: string | null; typeCode?: number | null; typeName?: string | null }[];
  /** Selle karistusega lõpetatud (asendatud) karistused. */
  replaces?: PenaltyBasics[];
  /** Allutatud käitumiskontrollile. */
  probation?: boolean;
  collectionStatusCode?: number | null;
  collectionStatusName?: string | null;
  objectId?: number | null;
  statusCode?: number | null;
  statusName?: string | null;
  statusDate?: string | null;
  typeCode?: number | null;
  typeName?: string | null;
  subTypeCode?: number | null;
  subTypeName?: string | null;
  qualifications: PenaltyQualification[];
  offenceDate?: string | null;
  caseNumbers: string[];
  /** Menetleja asutus(ed). */
  authorities?: string[];
  remarks: string[];
  /** Mõistetud rahaline karistus. */
  amount?: number | null;
  currencyCode?: number | null;
  currencyName?: string | null;
  dayRates?: number | null;
  durationYears?: number | null;
  durationMonths?: number | null;
  durationDays?: number | null;
  durationHours?: number | null;
  paidAmount?: number | null;
  fulfilled: boolean;
  fulfilmentDetailCode?: number | null;
  fulfilmentDetailName?: string | null;
  cancelled: boolean;
  released: boolean;
  /** Lõpetatud teise kohustisega (e-toimiku LopetatavadKohustised). */
  terminated?: boolean;
  /** Otsuse jõustumise kuupäev. */
  enforcementStartDate?: string | null;
  enforcementEndDate?: string | null;
  enforcementDeadline?: string | null;
  closureDate?: string | null;
  receipts: PenaltyReceipt[];
}

export interface PenaltySubject {
  name: string;
  identifier?: string | null;
  birthDate?: string | null;
  deathDate?: string | null;
  birthPlace?: string | null;
  previousNames?: string | null;
  sexName?: string | null;
  citizenshipName?: string | null;
  motherTongueName?: string | null;
  educationName?: string | null;
  maritalStatusName?: string | null;
}

export interface ValidPenaltiesResult {
  subjects?: PenaltySubject[];
  queriedAt?: string | null;
  obligations: PenaltyObligation[];
  classifiersResolved: boolean;
}

/**
 * LJVIS2-57: MTR soidukikaart ("tegevusloa kinnitatud ärakiri"/"tõestatud
 * koopia" register entries) — see DSL/Ruuter/ljvis/POST/v1/xroad/mtr/
 * soidukikaart.yml for the SOAP->JSON mapping this mirrors.
 */
export interface MtrVehicle {
  registrationNumber: string;
  make: string;
  model: string;
  buildYear: string;
}

export interface MtrVehicleCard {
  type: string;
  registrationNumber: string;
  area: string;
  activityArea: string;
  activityAreaCode: string;
  registrationDate: string;
  mtrDetailLink: string;
  validityStart: string;
  validityEnd: string;
  vehicles: MtrVehicle[];
}

export interface MtrCompany {
  name: string;
  registryCode: string;
  phone: string;
  fax: string;
  email: string;
  website: string;
  mtrDetailLink: string;
}

export interface MtrSoidukikaart {
  company: MtrCompany;
  vehicleCards: MtrVehicleCard[];
}

/*
description: >-
  Lisab juriidilise isiku rikkumise vormile uue snapshot-rea. Versioon tõuseb ainult siis, kui lukustatud
  (kinnitatud või avalikustatud) vorm salvestatakse uuesti samas olekus. Otsus ja lõpetamise alus kantakse
  eelmiselt realt edasi. 0 rida = vormi on vahepeal muudetud (expected_revision ei klapi).
namespace: control-forms
params:
  key: { type: integer, required: true }
  status: { type: string, required: true }
  subjectType: { type: string, required: true }
  punishedPersonIdCode: { type: string, required: false }
  punishedPersonFirstName: { type: string, required: false }
  punishedPersonLastName: { type: string, required: false }
  punishedPersonBirthDate: { type: string, required: false }
  companyName: { type: string, required: true }
  companyRegCode: { type: string, required: true }
  companyCountryCode: { type: string, required: false }
  companyAddress: { type: string, required: false }
  companyLicenceNumber: { type: string, required: false }
  compoundFormKey: { type: string, required: false }
  compoundFormNumber: { type: string, required: false }
  controlDate: { type: string, required: false }
  vehicleRegNr: { type: string, required: false }
  violationStartDate: { type: string, required: false }
  violationEndDate: { type: string, required: false }
  violations5612006: { type: string, required: false }
  violations1652014: { type: string, required: false }
  violations200215: { type: string, required: false }
  violations5932008: { type: string, required: false }
  violations20201057: { type: string, required: false }
  proceedingType: { type: string, required: false }
  proceedingReferenceNumber: { type: string, required: false }
  proceedingStartDate: { type: string, required: false }
  proceedingOfficerName: { type: string, required: false }
  proceedingUnit: { type: string, required: false }
  notes: { type: string, required: false }
  created_by: { type: string, required: true }
  expected_revision: { type: string, required: false }
returns:
- { name: id, type: number, nullable: true }
- { name: form_number, type: string, nullable: true }
- { name: version, type: number, nullable: true }
- { name: revision, type: number, nullable: true }
*/
WITH latest AS (
  SELECT form_number, version, revision, status, enforcement_decision, proceeding_closure_basis
  FROM forms.carrier_penalty_form
  WHERE carrier_penalty_form_key = :key::BIGINT
  ORDER BY created_at DESC
  LIMIT 1
)
INSERT INTO forms.carrier_penalty_form (
  carrier_penalty_form_key,
  form_number,
  version,
  revision,
  status,
  subject_type,
  punished_person_id_code,
  punished_person_first_name,
  punished_person_last_name,
  punished_person_birth_date,
  company_name,
  company_reg_code,
  company_country_code,
  company_address,
  company_licence_number,
  compound_form_key,
  compound_form_number,
  control_date,
  vehicle_reg_nr,
  violation_start_date,
  violation_end_date,
  violations_561_2006,
  violations_165_2014,
  violations_2002_15,
  violations_593_2008,
  violations_2020_1057,
  proceeding_type,
  proceeding_reference_number,
  proceeding_start_date,
  proceeding_officer_name,
  proceeding_unit,
  notes,
  enforcement_decision,
  proceeding_closure_basis,
  created_by
)
SELECT
  :key::BIGINT,
  latest.form_number,
  CASE WHEN latest.status = 'saved' OR :status <> latest.status THEN latest.version ELSE latest.version + 1 END,
  latest.revision + 1,
  :status,
  :subjectType,
  NULLIF(:punishedPersonIdCode, ''),
  NULLIF(:punishedPersonFirstName, ''),
  NULLIF(:punishedPersonLastName, ''),
  NULLIF(:punishedPersonBirthDate, '')::DATE,
  :companyName,
  :companyRegCode,
  NULLIF(:companyCountryCode, ''),
  NULLIF(:companyAddress, ''),
  NULLIF(:companyLicenceNumber, ''),
  NULLIF(:compoundFormKey, '')::BIGINT,
  NULLIF(:compoundFormNumber, ''),
  NULLIF(:controlDate, '')::DATE,
  NULLIF(:vehicleRegNr, ''),
  NULLIF(:violationStartDate, '')::DATE,
  NULLIF(:violationEndDate, '')::DATE,
  COALESCE(NULLIF(:violations5612006, ''), '[]')::JSONB,
  COALESCE(NULLIF(:violations1652014, ''), '[]')::JSONB,
  COALESCE(NULLIF(:violations200215, ''), '[]')::JSONB,
  COALESCE(NULLIF(:violations5932008, ''), '[]')::JSONB,
  COALESCE(NULLIF(:violations20201057, ''), '[]')::JSONB,
  NULLIF(:proceedingType, ''),
  NULLIF(:proceedingReferenceNumber, ''),
  NULLIF(:proceedingStartDate, '')::DATE,
  NULLIF(:proceedingOfficerName, ''),
  NULLIF(:proceedingUnit, ''),
  NULLIF(:notes, ''),
  latest.enforcement_decision,
  latest.proceeding_closure_basis,
  :created_by
FROM latest
WHERE latest.status <> 'deleted'
  AND (NULLIF(:expected_revision, '') IS NULL OR latest.revision = NULLIF(:expected_revision, '')::BIGINT)
RETURNING carrier_penalty_form_key AS id, form_number, version, revision;

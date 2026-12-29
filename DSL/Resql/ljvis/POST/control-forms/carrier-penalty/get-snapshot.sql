/*
description: >-
  Juriidilise isiku rikkumise vormi üks versioonirida. id on rea primaarvõti, form_key vormi võti.
namespace: control-forms
params:
  id: { type: integer, required: true }
  form_key: { type: integer, required: true }
returns:
- { name: id, type: string, nullable: true }
- { name: form_number, type: string, nullable: true }
- { name: version, type: number, nullable: true }
- { name: revision, type: number, nullable: true }
- { name: status, type: string, nullable: true }
- { name: subject_type, type: string, nullable: true }
- { name: punished_person_id_code, type: string, nullable: true }
- { name: punished_person_first_name, type: string, nullable: true }
- { name: punished_person_last_name, type: string, nullable: true }
- { name: punished_person_birth_date, type: string, nullable: true }
- { name: company_name, type: string, nullable: true }
- { name: company_reg_code, type: string, nullable: true }
- { name: company_country_code, type: string, nullable: true }
- { name: company_address, type: string, nullable: true }
- { name: company_licence_number, type: string, nullable: true }
- { name: compound_form_key, type: string, nullable: true }
- { name: compound_form_number, type: string, nullable: true }
- { name: control_date, type: string, nullable: true }
- { name: vehicle_reg_nr, type: string, nullable: true }
- { name: violation_start_date, type: string, nullable: true }
- { name: violation_end_date, type: string, nullable: true }
- { name: violations_561_2006, type: string, nullable: true }
- { name: violations_165_2014, type: string, nullable: true }
- { name: violations_2002_15, type: string, nullable: true }
- { name: violations_593_2008, type: string, nullable: true }
- { name: violations_2020_1057, type: string, nullable: true }
- { name: proceeding_type, type: string, nullable: true }
- { name: proceeding_reference_number, type: string, nullable: true }
- { name: proceeding_start_date, type: string, nullable: true }
- { name: proceeding_officer_name, type: string, nullable: true }
- { name: proceeding_unit, type: string, nullable: true }
- { name: notes, type: string, nullable: true }
- { name: enforcement_decision, type: string, nullable: true }
- { name: proceeding_closure_basis, type: string, nullable: true }
- { name: created_at, type: string, nullable: true }
- { name: created_by, type: string, nullable: true }
*/
SELECT
  id,
  form_number,
  version,
  revision,
  status,
  subject_type,
  punished_person_id_code,
  punished_person_first_name,
  punished_person_last_name,
  punished_person_birth_date::text,
  company_name,
  company_reg_code,
  company_country_code,
  company_address,
  company_licence_number,
  compound_form_key::text,
  compound_form_number,
  control_date::text,
  vehicle_reg_nr,
  violation_start_date::text,
  violation_end_date::text,
  violations_561_2006::text,
  violations_165_2014::text,
  violations_2002_15::text,
  violations_593_2008::text,
  violations_2020_1057::text,
  proceeding_type,
  proceeding_reference_number,
  proceeding_start_date::text,
  proceeding_officer_name,
  proceeding_unit,
  notes,
  enforcement_decision,
  proceeding_closure_basis,
  created_at,
  created_by
FROM forms.carrier_penalty_form
WHERE id = :id::BIGINT
  AND carrier_penalty_form_key = :form_key::BIGINT;

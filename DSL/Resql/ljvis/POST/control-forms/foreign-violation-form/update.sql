/*
description: Update foreign violation form - appends a new snapshot row. form_number and template_version
  are always read from the latest snapshot; version is unchanged while the latest snapshot's status is
  'saved' (repeat saves do not bump /V) and increments by 1 only when re-saving already-locked (confirmed/published)
  data.
namespace: control-forms
params:
  key:
    type: integer
    required: false
  status:
    type: string
    required: false
  reportingCountryCode:
    type: string
    required: false
  reportingAuthority:
    type: string
    required: false
  inspectionCountryCode:
    type: string
    required: false
  inspectionDate:
    type: string
    required: false
  inspectionTime:
    type: string
    required: false
  inspectionAddressLine1:
    type: string
    required: false
  inspectionAddressLine2:
    type: string
    required: false
  inspectionRegion:
    type: string
    required: false
  inspectionCity:
    type: string
    required: false
  companyRegCode:
    type: string
    required: false
  companyName:
    type: string
    required: false
  companyCountryCode:
    type: string
    required: false
  companyAddressLine1:
    type: string
    required: false
  companyAddressLine2:
    type: string
    required: false
  companyCity:
    type: string
    required: false
  companyPostalCode:
    type: string
    required: false
  driverFirstName:
    type: string
    required: false
  driverLastName:
    type: string
    required: false
  vehicleRegNr:
    type: string
    required: false
  vehicleMake:
    type: string
    required: false
  vehicleModel:
    type: string
    required: false
  vehicleCountryCode:
    type: string
    required: false
  vehicleVin:
    type: string
    required: false
  vehicleFirstRegistration:
    type: string
    required: false
  vehicleBodyType:
    type: string
    required: false
  licenceCopyNumber:
    type: string
    required: false
  violationDescription:
    type: string
    required: false
  minorViolationsCount:
    type: string
    required: false
  sanctionCode:
    type: string
    required: false
  sanctionNotes:
    type: string
    required: false
  recommendedMeasureCode:
    type: string
    required: false
  recommendedMeasureNotes:
    type: string
    required: false
  recommendedMeasureGeneralNotes:
    type: string
    required: false
  violations:
    type: string
    required: false
    description: "JSON array of per-violation objects [{code, sanctionCode, sanctionNotes, recommendedMeasureCode, recommendedMeasureNotes}], or '[]' when no violations selected (top-level sanctionCode/recommendedMeasureCode act as the general-result fallback then)."
  dataEntryDate:
    type: string
    required: false
  inspectorFirstName:
    type: string
    required: false
  inspectorLastName:
    type: string
    required: false
  inspectorOrganisationId:
    type: string
    required: false
  inspectorUnit:
    type: string
    required: false
  inspectorProfession:
    type: string
    required: false
  additionalSanctionCodes:
    type: string
    required: false
  klimClarificationDate:
    type: string
    required: false
  carrierExplanationDate:
    type: string
    required: false
  penaltyValidUntil:
    type: string
    required: false
  penaltyExpiredOrProcessed:
    type: string
    required: false
  akvkNextMeetingDate:
    type: string
    required: false
  commissionLastDecisionDate:
    type: string
    required: false
  adminProcedureDecision:
    type: string
    required: false
  foreignAuthorityProposal:
    type: string
    required: false
  notifyCarrier:
    type: string
    required: false
  notifyLaborInspector:
    type: string
    required: false
  created_by:
    type: string
    required: false
  expected_revision:
    type: string
    required: false
    description: 'Optimistlik lukk: revision, mille kasutaja nägi. Kui antud ja vormi uusim rida on uuem, ei lisata midagi (0 rida = konflikt). Tühi = ei kontrollita (confirm/publish-voog ja süsteemikirjutajad).'
returns:
- name: id
  type: number
  nullable: true
- name: form_number
  type: string
  nullable: true
- name: version
  type: number
  nullable: true
- name: revision
  type: number
  nullable: true
*/
WITH latest AS (
  SELECT form_number,
         CASE WHEN status = 'saved' OR :status <> status THEN version ELSE version + 1 END AS version, revision,
         template_version
  FROM forms.foreign_violation_form
  WHERE foreign_violation_form_key = :key::BIGINT
  ORDER BY created_at DESC
  LIMIT 1
)
INSERT INTO forms.foreign_violation_form (
  foreign_violation_form_key,
  form_number,
  version,
  revision,
  template_version,
  status,
  reporting_country_code,
  reporting_authority_name,
  inspection_country_code,
  inspection_date,
  inspection_time,
  inspection_address_line1,
  inspection_address_line2,
  inspection_region,
  inspection_city,
  company_reg_code,
  company_name,
  company_country_code,
  company_address_line1,
  company_address_line2,
  company_city,
  company_postal_code,
  driver_first_name,
  driver_last_name,
  vehicle_reg_nr,
  vehicle_make,
  vehicle_model,
  vehicle_country_code,
  vehicle_vin,
  vehicle_first_registration,
  vehicle_body_type,
  licence_copy_number,
  violation_description,
  minor_violations_count,
  sanction_code,
  sanction_notes,
  recommended_measure_code,
  recommended_measure_notes,
  notes,
  violations,
  data_entry_date,
  inspector_first_name,
  inspector_last_name,
  inspector_organisation_id,
  inspector_unit,
  inspector_profession,
  additional_sanction_codes,
  klim_clarification_date,
  carrier_explanation_date,
  penalty_valid_until,
  penalty_expired_or_processed,
  akvk_next_meeting_date,
  commission_last_decision_date,
  admin_procedure_decision,
  foreign_authority_proposal,
  notify_carrier,
  notify_labor_inspector,
  erru_ncr_message_key,
  created_by
)
SELECT
  :key::BIGINT,
  latest.form_number,
  latest.version,
  latest.revision + 1,
  latest.template_version,
  :status,
  :reportingCountryCode,
  :reportingAuthority,
  NULLIF(:inspectionCountryCode, ''),
  :inspectionDate::DATE,
  NULLIF(:inspectionTime, '')::TIME,
  NULLIF(:inspectionAddressLine1, ''),
  NULLIF(:inspectionAddressLine2, ''),
  NULLIF(:inspectionRegion, ''),
  NULLIF(:inspectionCity, ''),
  NULLIF(:companyRegCode, ''),
  NULLIF(:companyName, ''),
  NULLIF(:companyCountryCode, ''),
  NULLIF(:companyAddressLine1, ''),
  NULLIF(:companyAddressLine2, ''),
  NULLIF(:companyCity, ''),
  NULLIF(:companyPostalCode, ''),
  NULLIF(:driverFirstName, ''),
  NULLIF(:driverLastName, ''),
  NULLIF(:vehicleRegNr, ''),
  NULLIF(:vehicleMake, ''),
  NULLIF(:vehicleModel, ''),
  NULLIF(:vehicleCountryCode, ''),
  NULLIF(:vehicleVin, ''),
  NULLIF(:vehicleFirstRegistration, '')::DATE,
  NULLIF(:vehicleBodyType, ''),
  NULLIF(:licenceCopyNumber, ''),
  NULLIF(:violationDescription, ''),
  NULLIF(:minorViolationsCount, '')::INTEGER,
  :sanctionCode,
  NULLIF(:sanctionNotes, ''),
  :recommendedMeasureCode,
  NULLIF(:recommendedMeasureNotes, ''),
  NULLIF(:recommendedMeasureGeneralNotes, ''),
  :violations::json,
  :dataEntryDate::DATE,
  COALESCE(:inspectorFirstName, ''),
  COALESCE(:inspectorLastName, ''),
  COALESCE(:inspectorOrganisationId, ''),
  COALESCE(:inspectorUnit, ''),
  COALESCE(:inspectorProfession, ''),
  COALESCE(NULLIF(:additionalSanctionCodes, ''), '[]')::JSONB,
  NULLIF(:klimClarificationDate, '')::DATE,
  NULLIF(:carrierExplanationDate, '')::DATE,
  NULLIF(:penaltyValidUntil, '')::DATE,
  COALESCE(NULLIF(:penaltyExpiredOrProcessed, ''), 'false')::BOOLEAN,
  NULLIF(:akvkNextMeetingDate, '')::DATE,
  NULLIF(:commissionLastDecisionDate, '')::DATE,
  NULLIF(:adminProcedureDecision, ''),
  COALESCE(NULLIF(:foreignAuthorityProposal, ''), 'false')::BOOLEAN,
  COALESCE(NULLIF(:notifyCarrier, ''), 'false')::BOOLEAN,
  COALESCE(NULLIF(:notifyLaborInspector, ''), 'false')::BOOLEAN,
  -- NCR-i lüli kandub edasi viimasest snapshotist, kus see on olemas
  (
    SELECT s.erru_ncr_message_key
    FROM forms.foreign_violation_form s
    WHERE s.foreign_violation_form_key = :key::BIGINT
      AND s.erru_ncr_message_key IS NOT NULL
    ORDER BY s.created_at DESC
    LIMIT 1
  ),
  :created_by
FROM latest
WHERE (NULLIF(:expected_revision, '') IS NULL OR latest.revision = NULLIF(:expected_revision, '')::BIGINT)
RETURNING foreign_violation_form_key AS id, form_number, version, revision;

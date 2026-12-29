/*
description: LJVIS2-9 cross-entity form search over forms.form_search view. Filters, pagination, sorting,
  row-level visibility (published, own, organisation, all).
namespace: control-forms
params:
  allowed_types:
    type: string
    required: false
    description: Comma-separated form_type codes the caller may see (row-level)
  caller_organisation_id:
    type: string
    required: false
    description: Caller organisation id (auth_user.organisationid); empty when unknown
  caller_view_unpublished:
    type: string
    required: false
    description: Literal true when the caller has control_form.view_unpublished (all rows, any status)
  caller_view_unit:
    type: string
    required: false
    description: Literal true when the caller has control_form.view_unit (rows of readable types created by users of the caller's own organisation and structural unit, any status)
  caller_structural_unit:
    type: string
    required: false
    description: Caller structural unit (auth_user.structuralunit, e.g. PPA_LOUNA); empty when unknown
  caller_view_organisation:
    type: string
    required: false
    description: Literal true when the caller has control_form.view_organisation (colleagues' rows of readable types, any status)
  actor_code:
    type: string
    required: false
    description: Caller personal code; own forms are always visible
  page:
    type: number
    required: false
    description: Page number (1-based)
  page_size:
    type: number
    required: false
    description: Rows per page
  sorting:
    type: string
    required: false
    description: Sort column and direction, e.g. 'main_date desc'
  date_from:
    type: string
    required: false
    description: Control date lower bound (inclusive), ISO yyyy-mm-dd
  date_to:
    type: string
    required: false
    description: Control date upper bound (inclusive), ISO yyyy-mm-dd
  form_type:
    type: string
    required: false
    description: Filter by a single form type
  form_number:
    type: string
    required: false
    description: Form number, partial match (ILIKE)
  vehicle_reg_nr:
    type: string
    required: false
    description: Vehicle registration number (ILIKE)
  company_reg_code:
    type: string
    required: false
    description: Company registry code (ILIKE)
  company_name:
    type: string
    required: false
    description: Company name (ILIKE)
  driver:
    type: string
    required: false
    description: Driver personal code or name (ILIKE over driver_search)
  county:
    type: string
    required: false
    description: Control location county / maakond, EHAK classifier value key (exact match)
  inspector_org_id:
    type: string
    required: false
    description: Performing authority organisation id
  has_violation:
    type: string
    required: false
    description: '''true'' / ''false'' - filter by violation presence'
  status:
    type: string
    required: false
    description: Form lifecycle status
  carrier_origin:
    type: string
    required: false
    description: "'ee' = Estonian carrier (country EE or unset), 'foreign' = foreign carrier, 'country:XX' = carrier of exactly that country code; empty = all"
  vr_reporting_country_code:
    type: string
    required: false
    description: VR only - reporting country code (exact match)
  vr_sanction_code:
    type: string
    required: false
    description: VR only - applied sanction code (exact match)
returns:
- name: form_type
  type: string
  nullable: true
- name: form_key
  type: number
  nullable: true
- name: compound_form_key
  type: number
  nullable: true
- name: form_number
  type: string
  nullable: true
- name: status
  type: string
  nullable: true
- name: main_date
  type: string
  nullable: true
- name: county
  type: string
  nullable: true
- name: vehicle_reg_nr
  type: string
  nullable: true
- name: company_reg_code
  type: string
  nullable: true
- name: company_name
  type: string
  nullable: true
- name: driver_search
  type: string
  nullable: true
- name: inspector_org_id
  type: string
  nullable: true
- name: inspector_name
  type: string
  nullable: true
- name: has_violation
  type: boolean
  nullable: true
- name: created_by
  type: string
  nullable: true
- name: total
  type: number
  nullable: true
*/
SELECT
    fs.form_type,
    fs.form_key,
    fs.compound_form_key,
    fs.form_number,
    fs.status,
    fs.main_date,
    fs.county,
    fs.vehicle_reg_nr,
    fs.company_reg_code,
    fs.company_name,
    fs.driver_search,
    fs.inspector_org_id,
    fs.inspector_name,
    fs.has_violation,
    fs.created_by,
    (COUNT(*) OVER ())::INTEGER AS total
FROM forms.form_search fs
WHERE
    -- Juriidilise isiku rikkumise vormi näeb igas olekus ainult selle vormi lugemisõigusega kasutaja.
    (fs.form_type <> 'carrier_penalty' OR fs.form_type = ANY (string_to_array(COALESCE(:allowed_types, ''), ',')))
    AND (fs.status = 'published'
     OR (COALESCE(:actor_code, '') <> '' AND fs.created_by = :actor_code)
     OR (:caller_view_unpublished = 'true'
         AND (fs.form_type <> 'tram_control_card' OR fs.form_type = ANY (string_to_array(COALESCE(:allowed_types, ''), ','))))
     OR (:caller_view_unit = 'true'
         AND COALESCE(:caller_organisation_id, '') <> ''
         AND COALESCE(:caller_structural_unit, '') <> ''
         AND fs.form_type = ANY (string_to_array(COALESCE(:allowed_types, ''), ','))
         AND (SELECT ua.organisation_id::text || '|' || COALESCE(ua.structural_unit, '')
              FROM users.user_account ua
              WHERE ua.personal_code = fs.created_by
              ORDER BY ua.created_at DESC
              LIMIT 1) = :caller_organisation_id || '|' || :caller_structural_unit)
     OR (:caller_view_organisation = 'true'
         AND COALESCE(:caller_organisation_id, '') <> ''
         AND fs.form_type = ANY (string_to_array(COALESCE(:allowed_types, ''), ','))
         AND (SELECT ua.organisation_id::text
              FROM users.user_account ua
              WHERE ua.personal_code = fs.created_by
              ORDER BY ua.created_at DESC
              LIMIT 1) = :caller_organisation_id))
    AND (COALESCE(:form_type, '') = '' OR fs.form_type = :form_type)
    AND (COALESCE(:date_from, '') = '' OR fs.main_date >= :date_from::DATE)
    AND (COALESCE(:date_to, '') = '' OR fs.main_date <= :date_to::DATE)
    AND (COALESCE(:form_number, '') = '' OR fs.form_number ILIKE '%' || trim(LEFT(:form_number, 100)) || '%')
    AND (COALESCE(:vehicle_reg_nr, '') = '' OR fs.vehicle_reg_nr ILIKE '%' || LEFT(:vehicle_reg_nr, 100) || '%')
    AND (COALESCE(:company_reg_code, '') = '' OR fs.company_reg_code ILIKE '%' || LEFT(:company_reg_code, 100) || '%')
    AND (COALESCE(:company_name, '') = '' OR fs.company_name ILIKE '%' || LEFT(:company_name, 100) || '%')
    AND (COALESCE(:driver, '') = '' OR fs.driver_search ILIKE '%' || lower(LEFT(:driver, 100)) || '%')
    AND (COALESCE(:county, '') = '' OR fs.county = :county)
    AND (COALESCE(:inspector_org_id, '') = '' OR fs.inspector_org_id = :inspector_org_id)
    AND (COALESCE(:has_violation, '') = '' OR fs.has_violation = :has_violation::BOOLEAN)
    AND (COALESCE(:carrier_origin, '') = ''
         OR (:carrier_origin = 'ee' AND COALESCE(NULLIF(fs.company_country_code, ''), 'EE') = 'EE')
         OR (:carrier_origin = 'foreign' AND COALESCE(NULLIF(fs.company_country_code, ''), 'EE') <> 'EE')
         OR (:carrier_origin LIKE 'country:%' AND COALESCE(NULLIF(fs.company_country_code, ''), 'EE') = upper(substr(:carrier_origin, 9))))
    AND (COALESCE(:status, '') = '' OR fs.status = :status)
    AND (COALESCE(:vr_reporting_country_code, '') = '' OR fs.vr_reporting_country_code = :vr_reporting_country_code)
    AND (COALESCE(:vr_sanction_code, '') = '' OR fs.vr_sanction_code = :vr_sanction_code)
ORDER BY
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'main_date asc'      THEN fs.main_date END ASC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'main_date desc'     THEN fs.main_date END DESC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'form_number asc'    THEN fs.form_number COLLATE "et-EE-x-icu" END ASC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'form_number desc'   THEN fs.form_number COLLATE "et-EE-x-icu" END DESC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'company_name asc'   THEN fs.company_name COLLATE "et-EE-x-icu" END ASC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'company_name desc'  THEN fs.company_name COLLATE "et-EE-x-icu" END DESC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'status asc'         THEN fs.status END ASC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'status desc'        THEN fs.status END DESC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'form_type asc'      THEN fs.form_type END ASC,
    CASE WHEN COALESCE(:sorting, 'main_date desc') = 'form_type desc'     THEN fs.form_type END DESC,
    fs.main_date DESC, fs.created_at DESC
LIMIT LEAST(GREATEST(:page_size::INTEGER, 1), 100)
OFFSET ((LEAST(GREATEST(:page::INTEGER, 1), 100000) - 1) * LEAST(GREATEST(:page_size::INTEGER, 1), 100));

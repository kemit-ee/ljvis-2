/*
description: 'LJVIS2-37 officer dashboard aggregate. Returns unfinished (compound status not published) koondvorm
  cases with their active sub-forms, unfinished standalone forms and a "needs attention" list (deadline
  / confirmed-not- published) - all scoped to either the caller''s own work (scope=own, created_by = :actor_code)
  or the caller''s whole organisation (scope=organisation, inspector_organisation_id / org-scoped standalone
  forms = :actor_org_code). Deadline rule (LJVIS2-37 AC): expedited (expedited/KIIR) = +15 days, general (general/YLD) =
  +45 days, both from the control_date (koondvorm or TRAM control card) or from the
  proceeding start date (legal person violation form); overdue from the deadline day
  itself, Europe/Tallinn calendar. Mirrors the CTE shape of forms.form_search (20260831120000) without touching that shared
  view.'
namespace: dashboard
params:
  scope:
    type: string
    required: false
    description: '''own'', ''unit'' (caller''s own organisation and structural unit) or ''organisation'''
  actor_code:
    type: string
    required: false
    description: auth_user.personalcode of the caller
  actor_org_id:
    type: string
    required: false
    description: auth_user.organisationid of the caller; compared with users.user_account.organisation_id only
  actor_org_code:
    type: string
    required: false
    description: auth_user.organisationcode of the caller; forms store the organisation code in inspector_organisation_id
  actor_unit:
    type: string
    required: false
    description: auth_user.structuralunit of the caller (scope 'unit')
returns:
- name: section
  type: string
  nullable: true
- name: payload
  type: string
  nullable: true
*/
-- NB: kõik `latest snapshot` CTE-d projekteerivad AINULT vajalikud skalaarveerud
-- (mitte `SELECT *`), et `drivers`/`trailers`/`files`/`violations_*` JSONB ei
-- läheks läbi DISTINCT ON sordi. `lc` hoiab `drivers`, sest driver_name vajab.
WITH lc AS (
    SELECT DISTINCT ON (compound_form_key)
        compound_form_key, form_number, status, control_date, control_time,
        vehicle_reg_nr, company_name, inspector_first_name, inspector_last_name,
        inspector_organisation_id, drivers, created_by
    FROM forms.compound_form
    ORDER BY compound_form_key, created_at DESC
),
compound_valid AS (
    SELECT * FROM lc WHERE status <> 'deleted'
),
compound_scoped AS (
    SELECT * FROM compound_valid cf
    WHERE (:scope = 'organisation' AND cf.inspector_organisation_id = :actor_org_code)
       OR (:scope NOT IN ('organisation', 'unit') AND cf.created_by = :actor_code)
       OR (:scope = 'unit' AND COALESCE(:actor_unit, '') <> '' AND (SELECT ua.organisation_id::text || '|' || COALESCE(ua.structural_unit, '')
           FROM users.user_account ua WHERE ua.personal_code = cf.created_by
           ORDER BY ua.created_at DESC LIMIT 1) = :actor_org_id || '|' || :actor_unit)
),
-- latest snapshot per sub-form, across all six sub-form tables, tagged with type
lsd AS (
    SELECT DISTINCT ON (sp_driver_form_key)
        sp_driver_form_key, compound_form_key, sub_form_number, status, proceeding_type, created_at, created_by
    FROM forms.sp_driver_form ORDER BY sp_driver_form_key, created_at DESC
),
lst AS (
    SELECT DISTINCT ON (sp_teammate_form_key)
        sp_teammate_form_key, compound_form_key, sub_form_number, status, proceeding_type, created_at, created_by
    FROM forms.sp_teammate_form ORDER BY sp_teammate_form_key, created_at DESC
),
lvt AS (
    SELECT DISTINCT ON (vehicle_technical_form_key)
        vehicle_technical_form_key, compound_form_key, sub_form_number, status, proceeding_type, created_at, created_by
    FROM forms.vehicle_technical_form ORDER BY vehicle_technical_form_key, created_at DESC
),
ltt AS (
    SELECT DISTINCT ON (trailer_technical_form_key)
        trailer_technical_form_key, compound_form_key, sub_form_number, status, proceeding_type, created_at, created_by
    FROM forms.trailer_technical_form ORDER BY trailer_technical_form_key, created_at DESC
),
ladr AS (
    SELECT DISTINCT ON (adr_form_key)
        adr_form_key, compound_form_key, sub_form_number, status, proceeding_type, created_at, created_by
    FROM forms.adr_form ORDER BY adr_form_key, created_at DESC
),
lkv AS (
    SELECT DISTINCT ON (kv_form_key)
        kv_form_key, compound_form_key, sub_form_number, status, created_at, created_by
    FROM forms.kv_form ORDER BY kv_form_key, created_at DESC
),
sub_union AS (
    SELECT 'sp_driver'::text AS form_type, sd.sp_driver_form_key AS form_key, sd.compound_form_key,
           sd.sub_form_number AS form_number, sd.status, sd.proceeding_type, sd.created_at, sd.created_by
    FROM lsd sd WHERE sd.status <> 'deleted'
    UNION ALL
    SELECT 'sp_teammate', st.sp_teammate_form_key, st.compound_form_key,
           st.sub_form_number, st.status, st.proceeding_type, st.created_at, st.created_by
    FROM lst st WHERE st.status <> 'deleted'
    UNION ALL
    SELECT 'vehicle_technical', vt.vehicle_technical_form_key, vt.compound_form_key,
           vt.sub_form_number, vt.status, vt.proceeding_type, vt.created_at, vt.created_by
    FROM lvt vt WHERE vt.status <> 'deleted'
    UNION ALL
    SELECT 'trailer_technical', tt.trailer_technical_form_key, tt.compound_form_key,
           tt.sub_form_number, tt.status, tt.proceeding_type, tt.created_at, tt.created_by
    FROM ltt tt WHERE tt.status <> 'deleted'
    UNION ALL
    SELECT 'adr', ad.adr_form_key, ad.compound_form_key,
           ad.sub_form_number, ad.status, ad.proceeding_type, ad.created_at, ad.created_by
    FROM ladr ad WHERE ad.status <> 'deleted'
    UNION ALL
    SELECT 'kv', kv.kv_form_key, kv.compound_form_key,
           kv.sub_form_number, kv.status, NULL::varchar, kv.created_at, kv.created_by
    FROM lkv kv WHERE kv.status <> 'deleted'
),
sub_scoped AS (
    SELECT su.*
    FROM sub_union su
    WHERE su.compound_form_key = ANY (SELECT cf.compound_form_key FROM compound_scoped cf)
),
compound_progress AS (
    SELECT
        cf.compound_form_key,
        cf.form_number,
        cf.status,
        cf.control_date,
        cf.control_time,
        cf.vehicle_reg_nr,
        cf.company_name,
        concat_ws(' ', cf.inspector_first_name, cf.inspector_last_name) AS inspector_name,
        (SELECT string_agg(concat_ws(' ', COALESCE(d->>'firstName', d->>'first_name'), COALESCE(d->>'lastName', d->>'last_name')), ', ')
         FROM jsonb_array_elements(cf.drivers) AS d) AS driver_name,
        cf.created_by,
        COALESCE(
            (SELECT jsonb_agg(jsonb_build_object(
                'formType', su.form_type,
                'formKey', su.form_key,
                'formNumber', su.form_number,
                'status', su.status,
                'proceedingType', su.proceeding_type
             ) ORDER BY su.form_type, su.form_key)
             FROM sub_scoped su WHERE su.compound_form_key = cf.compound_form_key),
            '[]'::jsonb
        ) AS sub_forms,
        NOT EXISTS (
            SELECT 1 FROM sub_scoped su
            WHERE su.compound_form_key = cf.compound_form_key AND su.status <> 'published'
        ) AND EXISTS (
            SELECT 1 FROM sub_scoped su WHERE su.compound_form_key = cf.compound_form_key
        ) AS all_published
    FROM compound_scoped cf
),
-- ── section 1: unfinished koondvorm cases (not every active sub-form published yet) ──
active_compound AS (
    SELECT jsonb_build_object(
        'compoundFormKey', compound_form_key,
        'formNumber', form_number,
        'status', status,
        'controlDate', control_date,
        'controlTime', control_time,
        'vehicleRegNr', vehicle_reg_nr,
        'companyName', company_name,
        'inspectorName', inspector_name,
        'driverName', driver_name,
        'subForms', sub_forms
    ) AS item,
    control_date AS sort_key
    FROM compound_progress
    WHERE status <> 'published'
),
-- ── section 2: unfinished standalone forms (saved/confirmed) ───────────────
-- mainTime/vehicleRegNr: only foreign_violation_form actually captures an
-- inspection time-of-day and a vehicle reg nr; labour_inspection/good_repute
-- have neither concept, so they report NULL (rendered as "-" on the FE).
standalone_union AS (
    SELECT 'foreign_violation'::text AS form_type, fv.foreign_violation_form_key AS form_key,
           fv.form_number, fv.status, fv.inspection_date AS main_date,
           fv.inspection_time AS main_time, fv.vehicle_reg_nr, fv.created_at, fv.created_by,
           NULL::varchar AS proceeding_type
    FROM (SELECT DISTINCT ON (foreign_violation_form_key)
              foreign_violation_form_key, form_number, status, inspection_date, inspection_time,
              vehicle_reg_nr, inspector_organisation_id, created_at, created_by
          FROM forms.foreign_violation_form
          ORDER BY foreign_violation_form_key, created_at DESC) fv
    WHERE fv.status NOT IN ('deleted','published')
      AND ((:scope = 'organisation' AND fv.inspector_organisation_id = :actor_org_code)
           OR (:scope NOT IN ('organisation', 'unit') AND fv.created_by = :actor_code)
           OR (:scope = 'unit' AND COALESCE(:actor_unit, '') <> '' AND (SELECT ua.organisation_id::text || '|' || COALESCE(ua.structural_unit, '')
               FROM users.user_account ua WHERE ua.personal_code = fv.created_by
               ORDER BY ua.created_at DESC LIMIT 1) = :actor_org_id || '|' || :actor_unit))
    UNION ALL
    SELECT 'labour_inspection', li.labour_inspection_form_key,
           li.form_number, li.status, li.inspection_date,
           NULL::time, NULL::varchar, li.created_at, li.created_by, NULL::varchar
    FROM (SELECT DISTINCT ON (labour_inspection_form_key)
              labour_inspection_form_key, form_number, status, inspection_date, created_at, created_by
          FROM forms.labour_inspection_form
          ORDER BY labour_inspection_form_key, created_at DESC) li
    WHERE li.status NOT IN ('deleted','published')
      AND li.created_by = :actor_code
    UNION ALL
    SELECT 'good_repute', gr.good_repute_form_key,
           gr.form_number, gr.status, gr.certificate_issue_date,
           NULL::time, NULL::varchar, gr.created_at, gr.created_by, NULL::varchar
    FROM (SELECT DISTINCT ON (good_repute_form_key)
              good_repute_form_key, form_number, status, certificate_issue_date, created_at, created_by
          FROM forms.good_repute_form
          ORDER BY good_repute_form_key, created_at DESC) gr
    WHERE gr.status NOT IN ('deleted','published')
      AND gr.created_by = :actor_code
    UNION ALL
    SELECT 'tram_control_card', tc.tram_control_card_key,
           tc.form_number, tc.status, tc.control_date,
           tc.control_time, tc.vehicle_reg_nr, tc.created_at, tc.created_by, tc.proceeding_type
    FROM (SELECT DISTINCT ON (tram_control_card_key)
              tram_control_card_key, form_number, status, control_date, control_time,
              vehicle_reg_nr, inspector_organisation_id, proceeding_type, created_at, created_by
          FROM forms.tram_control_card
          ORDER BY tram_control_card_key, created_at DESC) tc
    WHERE tc.status NOT IN ('deleted','published')
      AND ((:scope = 'organisation' AND tc.inspector_organisation_id = :actor_org_code)
           OR (:scope NOT IN ('organisation', 'unit') AND tc.created_by = :actor_code)
           OR (:scope = 'unit' AND COALESCE(:actor_unit, '') <> '' AND (SELECT ua.organisation_id::text || '|' || COALESCE(ua.structural_unit, '')
               FROM users.user_account ua WHERE ua.personal_code = tc.created_by
               ORDER BY ua.created_at DESC LIMIT 1) = :actor_org_id || '|' || :actor_unit))
    UNION ALL
    -- Vormil ei ole asutuse veergu, seega käib asutuse ja üksuse vaade koostaja konto järgi.
    SELECT 'carrier_penalty', cp.carrier_penalty_form_key,
           cp.form_number, cp.status, cp.proceeding_start_date,
           NULL::time, cp.vehicle_reg_nr, cp.created_at, cp.created_by, cp.proceeding_type
    FROM (SELECT DISTINCT ON (carrier_penalty_form_key)
              carrier_penalty_form_key, form_number, status, proceeding_start_date,
              vehicle_reg_nr, proceeding_type, created_at, created_by
          FROM forms.carrier_penalty_form
          ORDER BY carrier_penalty_form_key, created_at DESC) cp
    WHERE cp.status NOT IN ('deleted','published')
      AND ((:scope NOT IN ('organisation', 'unit') AND cp.created_by = :actor_code)
           OR (:scope IN ('organisation', 'unit') AND COALESCE(:actor_org_id, '') <> '' AND EXISTS (
               SELECT 1 FROM (
                   SELECT ua.organisation_id::text AS org_id, COALESCE(ua.structural_unit, '') AS unit
                   FROM users.user_account ua WHERE ua.personal_code = cp.created_by
                   ORDER BY ua.created_at DESC LIMIT 1) author
               WHERE author.org_id = :actor_org_id
                 AND (:scope = 'organisation' OR (COALESCE(:actor_unit, '') <> '' AND author.unit = :actor_unit)))))
),
active_standalone AS (
    SELECT jsonb_build_object(
        'formType', form_type, 'formKey', form_key, 'formNumber', form_number,
        'status', status, 'mainDate', main_date, 'mainTime', main_time, 'vehicleRegNr', vehicle_reg_nr
    ) AS item,
    main_date AS sort_key
    FROM standalone_union
),
-- ── section 3: needs attention (deadline overdue/soon, or confirmed-not-published) ──
-- compound_progress.sub_forms lahtipakitud SRF-ina select-listis (mitte LATERAL JOIN-iga)
deadline_src AS (
    SELECT cp.compound_form_key, cp.form_number, cp.control_date,
           jsonb_array_elements(cp.sub_forms) AS sf
    FROM compound_progress cp
),
-- Alamvormid (kuupäev koondvormilt), TRAM kontrollkaart (oma kuupäev, koondvormi pole) ja juriidilise isiku
-- rikkumise vorm (tähtaeg menetluse alustamise kuupäevast).
open_proceedings AS (
    SELECT
        ds.compound_form_key, ds.form_number, ds.sf->>'formType' AS form_type,
        (ds.sf->>'formKey')::bigint AS form_key, ds.sf->>'formNumber' AS sub_form_number,
        ds.sf->>'proceedingType' AS proceeding_type, ds.sf->>'status' AS status, ds.control_date
    FROM deadline_src ds
    UNION ALL
    SELECT NULL::bigint, su.form_number, su.form_type, su.form_key, NULL::text,
           su.proceeding_type, su.status, su.main_date
    FROM standalone_union su
    WHERE su.form_type IN ('tram_control_card', 'carrier_penalty')
),
deadline_candidates AS (
    SELECT op.*,
        op.control_date + CASE
            WHEN op.proceeding_type IN ('expedited', 'KIIR') THEN 15
            ELSE 45
        END AS deadline_at
    FROM open_proceedings op
    WHERE op.proceeding_type IN ('expedited', 'KIIR', 'general', 'YLD')
      AND op.status <> 'published'
),
needs_attention AS (
    SELECT jsonb_build_object(
        'compoundFormKey', compound_form_key,
        'formNumber', form_number,
        'formType', form_type,
        'formKey', form_key,
        'subFormNumber', sub_form_number,
        'proceedingType', proceeding_type,
        'deadlineAt', deadline_at,
        'reason', CASE
            WHEN deadline_at <= (CURRENT_TIMESTAMP AT TIME ZONE 'Europe/Tallinn')::date THEN 'overdue'
            ELSE 'upcoming'
        END
    ) AS item,
    deadline_at AS sort_key
    FROM deadline_candidates
    WHERE deadline_at < (CURRENT_TIMESTAMP AT TIME ZONE 'Europe/Tallinn')::date + 3
)
SELECT 'activeCompoundForms' AS section, COALESCE(jsonb_agg(item ORDER BY sort_key DESC), '[]'::jsonb)::text AS payload FROM active_compound
UNION ALL
SELECT 'activeStandaloneForms', COALESCE(jsonb_agg(item ORDER BY sort_key DESC), '[]'::jsonb)::text FROM active_standalone
UNION ALL
SELECT 'needsAttention', COALESCE(jsonb_agg(item ORDER BY sort_key ASC), '[]'::jsonb)::text FROM needs_attention;

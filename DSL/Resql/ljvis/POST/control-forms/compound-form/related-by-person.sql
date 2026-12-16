/*
description: Other compound inspection cards of the same driver with their confirmed/published sub-forms. A person
  matches by Estonian or foreign personal code, or by first name + last name + birth date. One row per sub-form.
namespace: control-forms
params:
  personal_code_ee:
    type: string
    required: false
    description: Estonian personal code
  personal_code_foreign:
    type: string
    required: false
    description: Foreign personal code
  first_name:
    type: string
    required: false
    description: First name (used together with last_name and birth_date)
  last_name:
    type: string
    required: false
    description: Last name
  birth_date:
    type: string
    required: false
    description: Birth date, ISO yyyy-mm-dd
  exclude_compound_form_key:
    type: string
    required: false
    description: Compound card currently open; left out of the result
returns:
- name: compound_form_key
  type: number
  nullable: true
- name: compound_form_number
  type: string
  nullable: true
- name: compound_status
  type: string
  nullable: true
- name: control_date
  type: string
  nullable: true
- name: form_type
  type: string
  nullable: true
- name: form_key
  type: number
  nullable: true
- name: form_number
  type: string
  nullable: true
- name: status
  type: string
  nullable: true
- name: has_violation
  type: boolean
  nullable: true
*/
WITH candidates AS (
    -- GIN pre-filter over all snapshots; the exact match is checked on the latest snapshot below.
    -- '#none#' keeps an empty parameter from matching anything.
    SELECT compound_form_key
    FROM forms.compound_form
    WHERE drivers @> jsonb_build_array(jsonb_build_object('personalCodeEe', COALESCE(NULLIF(:personal_code_ee, ''), '#none#')))
       OR drivers @> jsonb_build_array(jsonb_build_object('personal_code_ee', COALESCE(NULLIF(:personal_code_ee, ''), '#none#')))
       OR drivers @> jsonb_build_array(jsonb_build_object('personalCodeForeign', COALESCE(NULLIF(:personal_code_foreign, ''), '#none#')))
       OR drivers @> jsonb_build_array(jsonb_build_object('personal_code_foreign', COALESCE(NULLIF(:personal_code_foreign, ''), '#none#')))
       OR drivers @> jsonb_build_array(jsonb_build_object('birthDate', COALESCE(NULLIF(:birth_date, ''), '#none#')))
       OR drivers @> jsonb_build_array(jsonb_build_object('birth_date', COALESCE(NULLIF(:birth_date, ''), '#none#')))
),
latest AS (
    -- one index lookup per candidate; a plain DISTINCT ON scans the whole table under a generic plan
    SELECT compound_form_key, form_number, status, control_date, authority, drivers
    FROM forms.compound_form
    WHERE id = ANY (ARRAY(
        SELECT (SELECT x.id FROM forms.compound_form x
                WHERE x.compound_form_key = c.compound_form_key
                ORDER BY x.created_at DESC
                LIMIT 1)
        FROM (SELECT DISTINCT compound_form_key FROM candidates) c))
),
positions AS (
    -- positions of the matching person in drivers: 1 = driver, 2 = teammate
    SELECT l.compound_form_key, l.form_number, l.status, l.control_date,
           ARRAY(
               SELECT d.position
               FROM jsonb_array_elements(l.drivers) WITH ORDINALITY AS d(item, position)
               WHERE COALESCE(d.item->>'personalCodeEe', d.item->>'personal_code_ee') = NULLIF(:personal_code_ee, '')
                  OR lower(COALESCE(d.item->>'personalCodeForeign', d.item->>'personal_code_foreign'))
                         = lower(NULLIF(:personal_code_foreign, ''))
                  OR (    lower(trim(COALESCE(d.item->>'firstName', d.item->>'first_name'))) = lower(NULLIF(trim(:first_name), ''))
                      AND lower(trim(COALESCE(d.item->>'lastName', d.item->>'last_name'))) = lower(NULLIF(trim(:last_name), ''))
                      AND COALESCE(d.item->>'birthDate', d.item->>'birth_date') = NULLIF(:birth_date, ''))
           ) AS found
    FROM latest l
    WHERE l.status <> 'deleted'
      AND l.authority = 'PPA'
      AND l.compound_form_key IS DISTINCT FROM NULLIF(:exclude_compound_form_key, '')::BIGINT
),
matched AS (
    SELECT compound_form_key, form_number, status, control_date,
           1 = ANY (found) AS is_driver,
           2 = ANY (found) AS is_teammate
    FROM positions
    WHERE cardinality(found) > 0
),
sub_forms AS (
    -- violation rules are the same as in the forms.form_search view
    SELECT 'sp_driver' AS form_type, s.sp_driver_form_key AS form_key, s.compound_form_key,
           s.sub_form_number AS form_number, s.status,
           (s.result_type NOT IN ('ok', 'KORRAS', 'HOIATUS') OR s.additional_measure IS NOT NULL) AS has_violation
    FROM (SELECT DISTINCT ON (sp_driver_form_key) * FROM forms.sp_driver_form
          WHERE compound_form_key IN (SELECT compound_form_key FROM matched WHERE is_driver)
          ORDER BY sp_driver_form_key, created_at DESC) s
    UNION ALL
    SELECT 'sp_teammate', s.sp_teammate_form_key, s.compound_form_key, s.sub_form_number, s.status,
           (s.result_type NOT IN ('ok', 'KORRAS', 'HOIATUS') OR s.additional_measure IS NOT NULL)
    FROM (SELECT DISTINCT ON (sp_teammate_form_key) * FROM forms.sp_teammate_form
          WHERE compound_form_key IN (SELECT compound_form_key FROM matched)
          ORDER BY sp_teammate_form_key, created_at DESC) s
    WHERE CASE
            -- the teammate form names its own person; older forms without it belong to drivers[2]
            WHEN COALESCE(NULLIF(s.person_code_ee, ''), NULLIF(s.person_code_foreign, ''),
                          NULLIF(s.person_last_name, '')) IS NULL
                THEN s.compound_form_key IN (SELECT compound_form_key FROM matched WHERE is_teammate)
            ELSE COALESCE(
                    s.person_code_ee = NULLIF(:personal_code_ee, '')
                 OR lower(s.person_code_foreign) = lower(NULLIF(:personal_code_foreign, ''))
                 OR (    lower(trim(s.person_first_name)) = lower(NULLIF(trim(:first_name), ''))
                     AND lower(trim(s.person_last_name)) = lower(NULLIF(trim(:last_name), ''))
                     AND s.person_birth_date::TEXT = NULLIF(:birth_date, '')),
                 FALSE)
          END
    UNION ALL
    SELECT 'vehicle_technical', s.vehicle_technical_form_key, s.compound_form_key, s.sub_form_number, s.status,
           s.result_type <> 'ok'
    FROM (SELECT DISTINCT ON (vehicle_technical_form_key) * FROM forms.vehicle_technical_form
          WHERE compound_form_key IN (SELECT compound_form_key FROM matched)
          ORDER BY vehicle_technical_form_key, created_at DESC) s
    UNION ALL
    SELECT 'trailer_technical', s.trailer_technical_form_key, s.compound_form_key, s.sub_form_number, s.status,
           s.result_type <> 'ok'
    FROM (SELECT DISTINCT ON (trailer_technical_form_key) * FROM forms.trailer_technical_form
          WHERE compound_form_key IN (SELECT compound_form_key FROM matched)
          ORDER BY trailer_technical_form_key, created_at DESC) s
    UNION ALL
    SELECT 'adr', s.adr_form_key, s.compound_form_key, s.sub_form_number, s.status,
           s.result_type <> 'ok'
    FROM (SELECT DISTINCT ON (adr_form_key) * FROM forms.adr_form
          WHERE compound_form_key IN (SELECT compound_form_key FROM matched)
          ORDER BY adr_form_key, created_at DESC) s
    UNION ALL
    SELECT 'kv', s.kv_form_key, s.compound_form_key, s.sub_form_number, s.status, FALSE
    FROM (SELECT DISTINCT ON (kv_form_key) * FROM forms.kv_form
          WHERE compound_form_key IN (SELECT compound_form_key FROM matched)
          ORDER BY kv_form_key, created_at DESC) s
)
SELECT
    s.compound_form_key,
    (SELECT m.form_number FROM matched m WHERE m.compound_form_key = s.compound_form_key)  AS compound_form_number,
    (SELECT m.status FROM matched m WHERE m.compound_form_key = s.compound_form_key)       AS compound_status,
    (SELECT m.control_date FROM matched m WHERE m.compound_form_key = s.compound_form_key) AS control_date,
    s.form_type,
    s.form_key,
    s.form_number,
    s.status,
    COALESCE(s.has_violation, FALSE) AS has_violation
FROM sub_forms s
WHERE s.status IN ('confirmed', 'published')
ORDER BY control_date DESC, s.compound_form_key DESC, s.form_type, s.form_key;

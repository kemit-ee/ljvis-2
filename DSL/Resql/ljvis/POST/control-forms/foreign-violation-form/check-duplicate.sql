/*
description: Find another foreign violation form with the same notice content - reporting country, inspection
  date, vehicle registration number, set of violation codes and minor violation count. Company data is not
  compared, because a form created from an ERRU NCR message has no registry code. Only the latest snapshot of
  each form counts. An empty country, date or vehicle number matches nothing.
namespace: control-forms
params:
  reportingCountryCode:
    type: string
    required: false
  vehicleRegNr:
    type: string
    required: false
    description: Compared without spaces, hyphens and letter case
  inspectionDate:
    type: string
    required: false
    description: ISO yyyy-mm-dd
  violationCodes:
    type: string
    required: false
    description: Comma-separated violation codes in any order, empty when there are none
  minorViolationsCount:
    type: string
    required: false
    description: Empty is treated as 0
  excludeId:
    type: string
    required: false
returns:
- name: id
  type: number
  nullable: true
- name: form_number
  type: string
  nullable: true
- name: status
  type: string
  nullable: true
*/
WITH latest AS (
  SELECT DISTINCT ON (foreign_violation_form_key)
    foreign_violation_form_key, form_number, status, reporting_country_code, inspection_date,
    vehicle_reg_nr, violations, minor_violations_count
  FROM forms.foreign_violation_form
  WHERE foreign_violation_form_key IN (
    SELECT foreign_violation_form_key
    FROM forms.foreign_violation_form
    WHERE inspection_date = NULLIF(:inspectionDate, '')::DATE
  )
  ORDER BY foreign_violation_form_key, created_at DESC
)
SELECT
  foreign_violation_form_key AS id,
  form_number,
  status
FROM latest
WHERE status <> 'deleted'
  AND inspection_date = NULLIF(:inspectionDate, '')::DATE
  AND reporting_country_code = NULLIF(:reportingCountryCode, '')
  AND upper(regexp_replace(vehicle_reg_nr, '[\s-]', '', 'g'))
      = NULLIF(upper(regexp_replace(:vehicleRegNr, '[\s-]', '', 'g')), '')
  AND ARRAY(
        SELECT DISTINCT v.item->>'code'
        FROM jsonb_array_elements(violations) AS v(item)
        WHERE v.item->>'code' <> ''
        ORDER BY 1
      ) = ARRAY(
        SELECT DISTINCT c.code
        FROM unnest(string_to_array(:violationCodes, ',')) AS c(code)
        WHERE c.code <> ''
        ORDER BY 1
      )
  AND COALESCE(minor_violations_count, 0) = COALESCE(NULLIF(:minorViolationsCount, '')::INTEGER, 0)
  AND foreign_violation_form_key IS DISTINCT FROM NULLIF(:excludeId, '')::BIGINT
ORDER BY foreign_violation_form_key DESC
LIMIT 1;

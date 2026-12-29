/*
description: Get version history snapshots for a legal person violation form
namespace: control-forms
params:
  id:
    type: integer
    required: false
    description: Legal person violation form key
returns:
- name: snapshot_id
  type: number
  nullable: true
- name: version
  type: number
  nullable: true
- name: status
  type: string
  nullable: true
- name: created_at
  type: string
  nullable: true
- name: created_by
  type: string
  nullable: true
- name: org_name
  type: string
  nullable: true
*/
WITH ranked AS (
  SELECT
    id,
    carrier_penalty_form_key,
    version,
    status,
    created_at,
    created_by,
    LEAD(status) OVER (
      PARTITION BY carrier_penalty_form_key
      ORDER BY created_at ASC
    ) AS next_status
  FROM forms.carrier_penalty_form
  WHERE carrier_penalty_form_key = :id::BIGINT
),
filtered AS (
  SELECT
    id AS snapshot_id,
    version,
    status,
    created_at,
    created_by
  FROM ranked
  WHERE status != 'saved' OR next_status IS DISTINCT FROM status
)
SELECT
  snapshot_id,
  version,
  status,
  created_at,
  COALESCE(
    (SELECT first_name || ' ' || last_name FROM users.user_account WHERE user_account.personal_code = filtered.created_by ORDER BY user_account.id DESC LIMIT 1),
    filtered.created_by
  ) AS created_by,
  (SELECT organisation_name FROM users.user_account WHERE user_account.personal_code = filtered.created_by ORDER BY user_account.id DESC LIMIT 1) AS org_name
FROM filtered
ORDER BY created_at;

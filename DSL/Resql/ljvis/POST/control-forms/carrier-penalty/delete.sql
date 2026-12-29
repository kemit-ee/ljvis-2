/*
description: >-
  Kustutab juriidilise isiku rikkumise vormi: lisab uusimast reast koopia olekuga deleted, ajalugu jääb alles.
namespace: control-forms
params:
  key: { type: integer, required: true }
  created_by: { type: string, required: true }
returns:
- { name: id, type: number, nullable: true }
- { name: form_number, type: string, nullable: true }
- { name: version, type: number, nullable: true }
*/
WITH latest AS (
  SELECT *
  FROM forms.carrier_penalty_form
  WHERE carrier_penalty_form_key = :key::BIGINT
  ORDER BY created_at DESC
  LIMIT 1
)
INSERT INTO forms.carrier_penalty_form
SELECT (jsonb_populate_record(
    NULL::forms.carrier_penalty_form,
    to_jsonb(l) || jsonb_build_object(
      'id', nextval('forms.carrier_penalty_form_id_seq'),
      'revision', l.revision + 1,
      'created_at', now(),
      'status', 'deleted',
      'created_by', :created_by
    )
)).*
FROM latest l
WHERE l.status <> 'deleted'
RETURNING carrier_penalty_form_key AS id, form_number, version;

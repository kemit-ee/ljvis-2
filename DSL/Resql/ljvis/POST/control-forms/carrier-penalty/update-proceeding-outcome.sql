/*
description: >-
  Karistusregistri kasutaja sisestab kinnitatud juriidilise isiku rikkumise vormile menetluse tulemuse.
  Lisab uue snapshot-rea; olek, versioon ja muud väljad kantakse edasi.
namespace: control-forms
params:
  key: { type: integer, required: true }
  enforcementDecision: { type: string, required: false }
  proceedingClosureBasis: { type: string, required: false }
  created_by: { type: string, required: false }
returns:
- { name: id, type: number, nullable: true }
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
      'created_by', COALESCE(NULLIF(:created_by, ''), 'system'),
      'enforcement_decision', NULLIF(btrim(:enforcementDecision), ''),
      'proceeding_closure_basis', NULLIF(btrim(:proceedingClosureBasis), '')
    )
)).*
FROM latest l
WHERE l.status = 'confirmed'
RETURNING carrier_penalty_form_key AS id;

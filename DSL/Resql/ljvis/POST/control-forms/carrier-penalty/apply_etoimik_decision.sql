/*
description: >-
  Kirjutab e-toimikust saadud jõustunud otsuse kinnitatud vormile ja avalikustab vormi. Kutsutakse iga
  kandidaadi kohta; found=false või vahepeal muutunud vorm ei tee midagi (0 rida).
namespace: control-forms
params:
  key: { type: integer, required: true }
  found: { type: string, required: true }
  enforcementDecision: { type: string, required: false }
  proceedingClosureBasis: { type: string, required: false }
  created_by: { type: string, required: true }
returns:
- { name: id, type: number, nullable: true }
- { name: form_number, type: string, nullable: true }
- { name: version, type: number, nullable: true }
- { name: status, type: string, nullable: true }
*/
-- Kord e-toimikust saadud otsust automaatika enam ei puutu, ka siis, kui see on käsitsi tühjendatud.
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
      'version', l.version + 1,
      'status', 'published',
      'created_by', :created_by,
      'enforcement_decision', NULLIF(btrim(:enforcementDecision), ''),
      'proceeding_closure_basis', NULLIF(btrim(:proceedingClosureBasis), '')
    )
)).*
FROM latest l
WHERE :found IN ('true', '1', 'yes')
  AND l.status = 'confirmed'
  AND l.enforcement_decision IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM forms.carrier_penalty_form h
    WHERE h.carrier_penalty_form_key = l.carrier_penalty_form_key AND h.created_by = 'eToimik öine uuendus'
  )
RETURNING carrier_penalty_form_key AS id, form_number, version, status;

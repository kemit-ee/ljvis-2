/*
description: >-
  Auditikirje e-toimiku päringu tehtud avalikustamisest. Kutsutakse iga kandidaadi kohta; found=false ei
  lisa midagi.
namespace: control-forms
params:
  found: { type: string, required: true }
  key: { type: string, required: true }
  form_number: { type: string, required: false }
returns:
- { name: event_id, type: string, nullable: true }
*/
INSERT INTO audit.audit_event (
    event_id, event_type, event_category, actor_name, actor_personal_code_hash,
    description, log_content, created_by
)
SELECT
    audit.generate_ulid(),
    'control_form.carrier_penalty.publish',
    'control_form_management',
    'E-toimik',
    audit.hash_personal_code(''),
    'Avalikustati juriidilise isiku rikkumise vorm ' || :form_number || ', olek: confirmed → published',
    jsonb_build_object('formKey', :key, 'formNumber', :form_number,
                       'oldStatus', 'confirmed', 'newStatus', 'published'),
    'e-toimik'
WHERE :found IN ('true', '1', 'yes')
RETURNING event_id;

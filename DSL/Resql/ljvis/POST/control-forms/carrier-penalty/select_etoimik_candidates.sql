/*
description: >-
  Kinnitatud juriidilise isiku rikkumise vormid, mille otsust e-toimikust küsida: menetluse number ja füüsilise
  isiku tuvastus (isikukood või ees- ja perekonnanimi koos sünniajaga) on olemas, otsust veel ei ole.
  Juriidilise isiku vormid jäävad välja, sest päringul AnnaIsikuKvalifikatsioonid ei ole registrikoodi välja.
namespace: control-forms
params: {}
returns:
- { name: id, type: number, nullable: true }
- { name: proceeding_type, type: string, nullable: true }
- { name: proceeding_reference_number, type: string, nullable: true }
- { name: punished_person_id_code, type: string, nullable: true }
- { name: punished_person_first_name, type: string, nullable: true }
- { name: punished_person_last_name, type: string, nullable: true }
- { name: punished_person_birth_date, type: string, nullable: true }
*/
WITH latest AS (
  SELECT DISTINCT ON (carrier_penalty_form_key)
    carrier_penalty_form_key AS id, status, subject_type, proceeding_type, proceeding_reference_number,
    punished_person_id_code, punished_person_first_name, punished_person_last_name,
    punished_person_birth_date, enforcement_decision
  FROM forms.carrier_penalty_form
  ORDER BY carrier_penalty_form_key, created_at DESC
)
SELECT id, proceeding_type, proceeding_reference_number, punished_person_id_code,
       punished_person_first_name, punished_person_last_name, punished_person_birth_date::text
FROM latest
WHERE status = 'confirmed'
  AND subject_type <> 'legal_person'
  AND COALESCE(btrim(proceeding_reference_number), '') <> ''
  AND (punished_person_id_code IS NOT NULL
       OR (punished_person_first_name IS NOT NULL AND punished_person_last_name IS NOT NULL
           AND punished_person_birth_date IS NOT NULL))
  AND enforcement_decision IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM forms.carrier_penalty_form h
    WHERE h.carrier_penalty_form_key = latest.id AND h.created_by = 'eToimik öine uuendus'
  )
ORDER BY id;

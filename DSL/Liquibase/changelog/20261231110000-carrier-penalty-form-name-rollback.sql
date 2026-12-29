-- liquibase formatted sql
-- changeset ljvis:20261231110000-rollback ignore:true splitStatements:false

UPDATE users.permission
SET description = 'Vedaja karistamise vormi andmete lugemine'
WHERE code = 'carrier_penalty_form.read';

UPDATE users.permission
SET description = 'Vedaja karistamise vormi loomine, täitmine, salvestamine ja kinnitamine'
WHERE code = 'carrier_penalty_form.write';

UPDATE classifier.classifier_value
SET name = 'Vedaja, veokorraldusjuhi ja tegevjuhi karistamise vorm'
WHERE code = 'CARRIER_PENALTY'
  AND name = 'Juriidilise isiku rikkumise vorm';

COMMENT ON TABLE forms.carrier_penalty_form IS 'Vedaja, veokorraldusjuhi ja tegevjuhi karistamise vorm. INSERT-only snapshot: iga muudatus lisab täieliku uue rea, kehtiv seis on vormivõtme uusim rida (created_at DESC).';

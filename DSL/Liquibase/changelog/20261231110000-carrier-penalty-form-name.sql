-- liquibase formatted sql
-- changeset ljvis:20261231110000 ignore:true splitStatements:false
--
-- Vormi carrier_penalty uus nimi on "Juriidilise isiku rikkumise vorm". Koodid ei muutu.

UPDATE users.permission
SET description = 'Juriidilise isiku rikkumise vormi andmete lugemine'
WHERE code = 'carrier_penalty_form.read';

UPDATE users.permission
SET description = 'Juriidilise isiku rikkumise vormi loomine, täitmine, salvestamine ja kinnitamine'
WHERE code = 'carrier_penalty_form.write';

UPDATE classifier.classifier_value
SET name = 'Juriidilise isiku rikkumise vorm'
WHERE code = 'CARRIER_PENALTY'
  AND name = 'Vedaja, veokorraldusjuhi ja tegevjuhi karistamise vorm';

COMMENT ON TABLE forms.carrier_penalty_form IS 'Juriidilise isiku rikkumise vorm (juriidiline isik, veokorraldusjuht või tegevjuht). INSERT-only snapshot: iga muudatus lisab täieliku uue rea, kehtiv seis on vormivõtme uusim rida (created_at DESC).';

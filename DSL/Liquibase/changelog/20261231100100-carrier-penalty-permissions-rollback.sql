-- liquibase formatted sql
-- changeset ljvis:20261231100100-rollback ignore:true splitStatements:false
-- Grupi snapshot'id on append-only: Super Admin Group'i rida jääb alles, kuid kataloogist
-- eemaldatud õigusel ei ole mõju. Kasutajagrupp jääb alles, sest sellega võib olla seotud kasutajaid.

DELETE FROM classifier.classifier_value WHERE code = 'CARRIER_PENALTY' AND created_by = 'ljvis2';
DELETE FROM users.permission WHERE code IN ('carrier_penalty_form.read', 'carrier_penalty_form.write');

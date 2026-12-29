-- liquibase formatted sql
-- changeset ljvis:20261231100000-rollback ignore:true splitStatements:false
DROP TABLE IF EXISTS forms.carrier_penalty_form;
DROP FUNCTION IF EXISTS forms.set_carrier_penalty_form_revision();
DROP SEQUENCE IF EXISTS forms.seq_carrier_penalty_form_key;

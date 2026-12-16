-- liquibase formatted sql
-- changeset ljvis:20261229170000-rollback ignore:true
-- Grupi snapshot'id on append-only; eemaldatakse ainult kataloogikirje.

DELETE FROM users.permission WHERE code = 'carrier_notification.send';

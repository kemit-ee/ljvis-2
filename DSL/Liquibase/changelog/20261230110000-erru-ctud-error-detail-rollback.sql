-- liquibase formatted sql
-- changeset ljvis:20261230110000-rollback ignore:true splitStatements:false
-- Refuse rollback while typed errors exist: the history is INSERT-only and the incoming error rows would violate the
-- restored search constraints.
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM erru.ctud_request WHERE error_type IS NOT NULL OR error_code IS NOT NULL) THEN
  RAISE EXCEPTION 'CTUD error detail (error_type / error_code) is in use and cannot be rolled back';
 END IF;
END $$;
DROP FUNCTION IF EXISTS erru.ctud_mark_no_response(INTEGER, INTEGER);
DROP FUNCTION IF EXISTS erru.ctud_record_inbound_error(UUID, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS erru.ctud_record_hub_error(UUID, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS erru.ctud_append_error(erru.ctud_request, TEXT, TEXT, TEXT);
DROP INDEX IF EXISTS erru.idx_ctud_outgoing_sent;
ALTER TABLE erru.ctud_request DROP CONSTRAINT IF EXISTS chk_ctud_min_two_search_criteria;
ALTER TABLE erru.ctud_request ADD CONSTRAINT chk_ctud_min_two_search_criteria CHECK (
    (CASE WHEN COALESCE(btrim(transport_undertaking_name), '') <> '' THEN 1 ELSE 0 END)
  + (CASE WHEN COALESCE(btrim(community_licence_number), '') <> '' THEN 1 ELSE 0 END)
  + (CASE WHEN COALESCE(btrim(vehicle_registration_number), '') <> '' THEN 1 ELSE 0 END) >= 2
);
ALTER TABLE erru.ctud_request DROP CONSTRAINT IF EXISTS chk_ctud_vehicle_country_required;
ALTER TABLE erru.ctud_request ADD CONSTRAINT chk_ctud_vehicle_country_required CHECK (
    COALESCE(btrim(vehicle_registration_number), '') = ''
    OR COALESCE(btrim(vehicle_registration_country), '') <> ''
);
ALTER TABLE erru.ctud_request DROP CONSTRAINT IF EXISTS chk_ctud_error_type;
ALTER TABLE erru.ctud_request DROP COLUMN IF EXISTS error_code;
ALTER TABLE erru.ctud_request DROP COLUMN IF EXISTS error_type;
COMMENT ON COLUMN erru.ctud_request.error_message IS 'Diagnostic text for status = error.';

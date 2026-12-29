-- liquibase formatted sql
-- changeset ljvis:20261230100000-rollback ignore:true splitStatements:false
-- Refuse rollback while typed errors exist: the history is INSERT-only and the incoming error rows would violate the
-- restored search-block constraint.
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM erru.cgr_request WHERE error_type IS NOT NULL OR error_code IS NOT NULL) THEN
  RAISE EXCEPTION 'CGR error detail (error_type / error_code) is in use and cannot be rolled back';
 END IF;
END $$;
DROP FUNCTION IF EXISTS erru.cgr_mark_no_response(INTEGER, INTEGER);
DROP FUNCTION IF EXISTS erru.cgr_record_inbound_error(UUID, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS erru.cgr_record_hub_error(UUID, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS erru.cgr_append_error(erru.cgr_request, TEXT, TEXT, TEXT);
DROP INDEX IF EXISTS erru.idx_cgr_outgoing_sent;
ALTER TABLE erru.cgr_request DROP CONSTRAINT IF EXISTS chk_cgr_search_choice;
ALTER TABLE erru.cgr_request ADD CONSTRAINT chk_cgr_search_choice CHECK (
    (
        COALESCE(btrim(tm_family_name), '') <> ''
        AND COALESCE(btrim(tm_first_name), '') <> ''
        AND tm_date_of_birth IS NOT NULL
    )
    OR
    (
        COALESCE(btrim(certificate_number), '') <> ''
        AND certificate_issue_date IS NOT NULL
        AND COALESCE(btrim(certificate_issue_country), '') <> ''
    )
);
ALTER TABLE erru.cgr_request DROP CONSTRAINT IF EXISTS chk_cgr_error_type;
ALTER TABLE erru.cgr_request DROP COLUMN IF EXISTS error_code;
ALTER TABLE erru.cgr_request DROP COLUMN IF EXISTS error_type;
COMMENT ON COLUMN erru.cgr_request.error_message IS 'Diagnostic text for status = error.';
-- Restore cgr_apply_response as created by 20261222100000 (a late answer after an error is refused again).
CREATE OR REPLACE FUNCTION erru.cgr_apply_response(p_workflow UUID, p_states JSONB)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT, workflow_id TEXT)
LANGUAGE plpgsql AS $$
DECLARE v erru.cgr_request%ROWTYPE; v_key BIGINT; v_merged JSONB;
BEGIN
  SELECT r.cgr_request_key INTO v_key FROM erru.cgr_request r
    WHERE r.workflow_id = p_workflow AND r.direction = 'outgoing'
    ORDER BY r.created_at DESC, r.id DESC LIMIT 1;
  IF v_key IS NULL THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('erru.cgr:' || v_key, 0));
  SELECT * INTO v FROM erru.cgr_request r WHERE r.cgr_request_key = v_key
    ORDER BY r.version DESC, r.id DESC LIMIT 1;
  IF v.status NOT IN ('sending','send_unknown','sent','responded') THEN RETURN; END IF;
  SELECT COALESCE(jsonb_agg(x.e ORDER BY x.ord), '[]'::JSONB) INTO v_merged FROM (
    SELECT COALESCE((SELECT n FROM jsonb_array_elements(p_states) n WHERE n->>'memberStateCode' = o.e->>'memberStateCode' LIMIT 1), o.e) AS e,
           o.ord
      FROM jsonb_array_elements(COALESCE(v.member_states, '[]'::JSONB)) WITH ORDINALITY AS o(e, ord)
    UNION ALL
    SELECT m.n, 1000000 + m.ord
      FROM jsonb_array_elements(p_states) WITH ORDINALITY AS m(n, ord)
      WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(COALESCE(v.member_states, '[]'::JSONB)) o2
                         WHERE o2->>'memberStateCode' = m.n->>'memberStateCode')
  ) x;
  IF v.status = 'responded' AND v_merged = v.member_states THEN RETURN; END IF;
  RETURN QUERY INSERT INTO erru.cgr_request (
    cgr_request_key, version, direction, status, business_case_id, technical_id, workflow_id, sent_at,
    cgr_from, cgr_to, originating_authority, request_source, request_purpose,
    tm_first_name, tm_family_name, tm_date_of_birth, tm_place_of_birth,
    tm_first_name_search_key, tm_family_name_search_key,
    certificate_number, certificate_issue_date, certificate_issue_country,
    member_states, handler_personal_code, handler_name, error_message, created_by
  ) VALUES (
    v.cgr_request_key, v.version + 1, v.direction, 'responded', v.business_case_id, v.technical_id, v.workflow_id, v.sent_at,
    v.cgr_from, v.cgr_to, v.originating_authority, v.request_source, v.request_purpose,
    v.tm_first_name, v.tm_family_name, v.tm_date_of_birth, v.tm_place_of_birth,
    v.tm_first_name_search_key, v.tm_family_name_search_key,
    v.certificate_number, v.certificate_issue_date, v.certificate_issue_country,
    v_merged, v.handler_personal_code, v.handler_name, NULL, 'system'
  ) RETURNING erru.cgr_request.cgr_request_key, erru.cgr_request.business_case_id::TEXT,
              erru.cgr_request.version, erru.cgr_request.status::TEXT, erru.cgr_request.workflow_id::TEXT;
END $$;

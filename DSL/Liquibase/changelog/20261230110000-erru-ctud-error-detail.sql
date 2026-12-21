-- liquibase formatted sql
-- changeset ljvis:20261230110000 ignore:true splitStatements:false
-- ERRU CTUD failures become part of the request itself, the same way as CGR (20261230100000).

ALTER TABLE erru.ctud_request
    ADD COLUMN IF NOT EXISTS error_type VARCHAR(30),
    ADD COLUMN IF NOT EXISTS error_code VARCHAR(50);

COMMENT ON COLUMN erru.ctud_request.error_type IS 'Why a request is in status error, NULL for an untyped error (a send that the Hub rejected, see error_message). Outgoing: error_notification, no_response. Incoming: error_notification_sent, answer_expired, answer_rejected. Same meaning as erru.cgr_request.error_type.';
COMMENT ON COLUMN erru.ctud_request.error_code IS 'ERRU ErrorNotification statusCode for error_notification, answer_rejected and error_notification_sent. NULL otherwise.';
COMMENT ON COLUMN erru.ctud_request.error_message IS 'Diagnostic text for status = error: the Hub statusMessage for typed errors, our own technical English text otherwise. The UI maps error_type and error_code to Estonian text and shows this as technical detail.';

ALTER TABLE erru.ctud_request
    ADD CONSTRAINT chk_ctud_error_type CHECK (
        error_type IS NULL
        OR (status = 'error' AND (
              (direction = 'outgoing' AND error_type IN ('error_notification', 'no_response'))
           OR (direction = 'incoming' AND error_type IN ('error_notification_sent', 'answer_expired', 'answer_rejected'))))
    );

-- An incoming message that fails before (or without) a valid business request has no complete search block, yet
-- the failure must stay visible. Only a typed incoming error row is exempt.
ALTER TABLE erru.ctud_request DROP CONSTRAINT chk_ctud_min_two_search_criteria;
ALTER TABLE erru.ctud_request ADD CONSTRAINT chk_ctud_min_two_search_criteria CHECK (
    (direction = 'incoming' AND status = 'error' AND error_type IS NOT NULL)
    OR (CASE WHEN COALESCE(btrim(transport_undertaking_name), '') <> '' THEN 1 ELSE 0 END)
     + (CASE WHEN COALESCE(btrim(community_licence_number), '') <> '' THEN 1 ELSE 0 END)
     + (CASE WHEN COALESCE(btrim(vehicle_registration_number), '') <> '' THEN 1 ELSE 0 END) >= 2
);
ALTER TABLE erru.ctud_request DROP CONSTRAINT chk_ctud_vehicle_country_required;
ALTER TABLE erru.ctud_request ADD CONSTRAINT chk_ctud_vehicle_country_required CHECK (
    (direction = 'incoming' AND status = 'error' AND error_type IS NOT NULL)
    OR COALESCE(btrim(vehicle_registration_number), '') = ''
    OR COALESCE(btrim(vehicle_registration_country), '') <> ''
);

CREATE INDEX IF NOT EXISTS idx_ctud_outgoing_sent ON erru.ctud_request (created_at) WHERE direction = 'outgoing' AND status = 'sent';

CREATE OR REPLACE FUNCTION erru.ctud_append_error(v erru.ctud_request, p_type TEXT, p_code TEXT, p_message TEXT)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY INSERT INTO erru.ctud_request (
    ctud_request_key, version, direction, status, business_case_id, technical_id, workflow_id, sent_at,
    ctud_from, ctud_to, originating_authority, request_source, request_purpose,
    transport_undertaking_name, community_licence_number, vehicle_registration_number,
    vehicle_registration_country, request_all_vehicles,
    responding_authority, response_status_code, response_status_message, response_content,
    handler_personal_code, handler_name, error_message, error_type, error_code, created_by
  ) VALUES (
    v.ctud_request_key, v.version + 1, v.direction, 'error', v.business_case_id, v.technical_id, v.workflow_id, v.sent_at,
    v.ctud_from, v.ctud_to, v.originating_authority, v.request_source, v.request_purpose,
    v.transport_undertaking_name, v.community_licence_number, v.vehicle_registration_number,
    v.vehicle_registration_country, v.request_all_vehicles,
    v.responding_authority, v.response_status_code, v.response_status_message, v.response_content,
    v.handler_personal_code, v.handler_name,
    NULLIF(left(btrim(COALESCE(p_message, '')), 500), ''), p_type, NULLIF(left(btrim(COALESCE(p_code, '')), 50), ''), 'system'
  ) RETURNING erru.ctud_request.ctud_request_key, erru.ctud_request.business_case_id::TEXT,
              erru.ctud_request.version, erru.ctud_request.status::TEXT;
END $$;

-- Hub ErrorNotification -> the CTUD request it is about (see erru.cgr_record_hub_error).
CREATE OR REPLACE FUNCTION erru.ctud_record_hub_error(p_workflow UUID, p_business_case TEXT, p_code TEXT, p_message TEXT)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT)
LANGUAGE plpgsql AS $$
DECLARE v erru.ctud_request%ROWTYPE; v_key BIGINT; v_type TEXT;
BEGIN
  IF p_workflow IS NOT NULL THEN
    SELECT r.ctud_request_key INTO v_key FROM erru.ctud_request r
      WHERE r.workflow_id = p_workflow ORDER BY r.created_at DESC, r.id DESC LIMIT 1;
  END IF;
  IF v_key IS NULL AND COALESCE(p_business_case, '') <> '' THEN
    SELECT r.ctud_request_key INTO v_key FROM erru.ctud_request r
      WHERE r.business_case_id = p_business_case AND r.direction = 'outgoing'
      ORDER BY r.created_at DESC, r.id DESC LIMIT 1;
  END IF;
  IF v_key IS NULL THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('erru.ctud:' || v_key, 0));
  SELECT * INTO v FROM erru.ctud_request r WHERE r.ctud_request_key = v_key
    ORDER BY r.version DESC, r.id DESC LIMIT 1;
  IF v.direction = 'outgoing' THEN
    IF NOT (v.status IN ('sending', 'send_unknown', 'sent') OR (v.status = 'error' AND v.error_type = 'no_response')) THEN RETURN; END IF;
    v_type := 'error_notification';
  ELSE
    IF v.status NOT IN ('received', 'answered') THEN RETURN; END IF;
    v_type := 'answer_rejected';
  END IF;
  RETURN QUERY SELECT * FROM erru.ctud_append_error(v, v_type, p_code, p_message);
END $$;

-- Our own failure on an incoming CTUD request (see erru.cgr_record_inbound_error).
CREATE OR REPLACE FUNCTION erru.ctud_record_inbound_error(p_technical UUID, p_type TEXT, p_code TEXT, p_message TEXT)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT)
LANGUAGE plpgsql AS $$
DECLARE
  v erru.ctud_request%ROWTYPE; v_key BIGINT; i erru.xml_inbox%ROWTYPE; j JSONB;
  v_case TEXT; v_from TEXT; v_sent TIMESTAMPTZ;
  v_name TEXT; v_licence TEXT; v_vehicle TEXT; v_country TEXT; v_all BOOLEAN := false;
  v_auth TEXT; v_source TEXT; v_purpose TEXT;
BEGIN
  IF p_technical IS NULL THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('erru.ctud.inbound:' || p_technical::TEXT, 0));
  SELECT r.ctud_request_key INTO v_key FROM erru.ctud_request r
    WHERE r.technical_id = p_technical AND r.direction = 'incoming'
    ORDER BY r.created_at DESC, r.id DESC LIMIT 1;
  IF v_key IS NOT NULL THEN
    SELECT * INTO v FROM erru.ctud_request r WHERE r.ctud_request_key = v_key ORDER BY r.version DESC, r.id DESC LIMIT 1;
    IF v.status NOT IN ('received', 'answered') THEN RETURN; END IF;
    RETURN QUERY SELECT * FROM erru.ctud_append_error(v, p_type, p_code, p_message);
    RETURN;
  END IF;

  SELECT * INTO i FROM erru.xml_inbox x WHERE x.technical_id = p_technical AND x.message_type = 'CheckTransportUndertakingData_Request';
  IF NOT FOUND THEN RETURN; END IF;
  v_case := left(COALESCE(NULLIF(btrim(i.business_case_id), ''), '-'), 36);
  BEGIN
    j := i.request_json::JSONB;
    v_from := upper(btrim(COALESCE(jsonb_path_query_first(j, '$.Header."@from"') #>> '{}', '')));
    v_from := CASE WHEN v_from ~ '^[A-Z]{2}$' THEN v_from END;
    v_name := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedCompany.*."@transportUndertakingName"') #>> '{}', '')), 150);
    IF lower(v_name) = 'unknown' THEN v_name := NULL; END IF;
    v_licence := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedCompany.*."@communityLicenceNumber"') #>> '{}', '')), 20);
    v_vehicle := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedCompany.*.Vehicle."@vehicleRegistrationNumber"') #>> '{}', '')), 20);
    v_country := upper(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedCompany.*.Vehicle."@vehicleRegistrationCountry"') #>> '{}', '')));
    v_country := CASE WHEN v_country ~ '^[A-Z]{2}$' THEN v_country END;
    v_all := lower(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedCompany."@requestAllVehicles"') #>> '{}', ''))) IN ('true', '1');
    v_auth := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body."@originatingAuthority"') #>> '{}', '')), 50);
    v_source := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body."@requestSource"') #>> '{}', '')), 30);
    v_purpose := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body."@requestPurpose"') #>> '{}', '')), 30);
    BEGIN v_sent := NULLIF(jsonb_path_query_first(j, '$.Header."@sentAt"') #>> '{}', '')::TIMESTAMPTZ;
    EXCEPTION WHEN OTHERS THEN v_sent := NULL; END;
  EXCEPTION WHEN OTHERS THEN
    v_from := NULL; v_name := NULL; v_licence := NULL; v_vehicle := NULL; v_country := NULL; v_all := false;
    v_auth := NULL; v_source := NULL; v_purpose := NULL; v_sent := NULL;
  END;
  RETURN QUERY INSERT INTO erru.ctud_request (
    ctud_request_key, version, direction, status, business_case_id, technical_id, workflow_id, sent_at,
    ctud_from, ctud_to, originating_authority, request_source, request_purpose,
    transport_undertaking_name, community_licence_number, vehicle_registration_number,
    vehicle_registration_country, request_all_vehicles, error_message, error_type, error_code, created_by
  ) VALUES (
    nextval('erru.seq_ctud_request_key'), 1, 'incoming', 'error', v_case, i.technical_id, i.workflow_id, v_sent,
    v_from, 'EE', NULLIF(v_auth, ''), NULLIF(v_source, ''), NULLIF(v_purpose, ''),
    NULLIF(v_name, ''), NULLIF(v_licence, ''), NULLIF(v_vehicle, ''), v_country, COALESCE(v_all, false),
    NULLIF(left(btrim(COALESCE(p_message, '')), 500), ''), p_type, NULLIF(left(btrim(COALESCE(p_code, '')), 50), ''), 'system'
  ) RETURNING erru.ctud_request.ctud_request_key, erru.ctud_request.business_case_id::TEXT,
              erru.ctud_request.version, erru.ctud_request.status::TEXT;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'erru.ctud_record_inbound_error failed for technical_id %: %', p_technical, SQLERRM;
  RETURN;
END $$;

-- Outgoing CTUD requests the Hub accepted and nobody answered within p_minutes (see erru.cgr_mark_no_response).
CREATE OR REPLACE FUNCTION erru.ctud_mark_no_response(p_minutes INTEGER, p_limit INTEGER DEFAULT 200)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT)
LANGUAGE plpgsql AS $$
DECLARE k BIGINT; v erru.ctud_request%ROWTYPE;
BEGIN
  FOR k IN
    -- Only rows that are still the newest snapshot: an answered request keeps its old "sent" row, and without this
    -- filter such rows would fill the limit for ever and newer unanswered requests would never be looked at.
    SELECT s.ctud_request_key FROM erru.ctud_request s
     WHERE s.direction = 'outgoing' AND s.status = 'sent' AND s.created_at < now() - make_interval(mins => GREATEST(p_minutes, 1))
       AND NOT EXISTS (SELECT 1 FROM erru.ctud_request n
                        WHERE n.ctud_request_key = s.ctud_request_key AND (n.version, n.id) > (s.version, s.id))
     ORDER BY s.ctud_request_key LIMIT GREATEST(LEAST(COALESCE(p_limit, 200), 1000), 1)
  LOOP
    PERFORM pg_advisory_xact_lock(hashtextextended('erru.ctud:' || k, 0));
    SELECT * INTO v FROM erru.ctud_request r WHERE r.ctud_request_key = k ORDER BY r.version DESC, r.id DESC LIMIT 1;
    CONTINUE WHEN v.status <> 'sent' OR v.created_at >= now() - make_interval(mins => GREATEST(p_minutes, 1));
    RETURN QUERY SELECT * FROM erru.ctud_append_error(v, 'no_response', NULL, 'No answer from the member state within ' || GREATEST(p_minutes, 1) || ' minutes of the Hub accepting the request');
  END LOOP;
END $$;

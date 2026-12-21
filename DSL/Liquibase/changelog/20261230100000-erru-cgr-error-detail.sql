-- liquibase formatted sql
-- changeset ljvis:20261230100000 ignore:true splitStatements:false
-- ERRU CGR failures become part of the request itself. Until now an ErrorNotification, an expired answer or a
-- failed answer lived only in erru.xml_inbox and never reached the request view; an outgoing request whose answer
-- never came stayed in "sent" forever. error_type says what went wrong (a closed list, mapped to Estonian text in
-- the UI), error_code carries the Hub statusCode and error_message the Hub statusMessage verbatim.

ALTER TABLE erru.cgr_request
    ADD COLUMN IF NOT EXISTS error_type VARCHAR(30),
    ADD COLUMN IF NOT EXISTS error_code VARCHAR(50);

COMMENT ON COLUMN erru.cgr_request.error_type IS 'Why a request is in status error, NULL for an untyped error (a send that the Hub rejected, see error_message). Outgoing: error_notification = the Hub (or the responding member state) answered with an ErrorNotification, no_response = no answer within the wait window (erru.cgr_mark_no_response; a late answer still turns the request into responded). Incoming: error_notification_sent = we answered the request with an ErrorNotification, answer_expired = the Hub response window passed before we could answer, answer_rejected = the Hub or the XSD rejected our answer (or the Hub sent an ErrorNotification about it).';
COMMENT ON COLUMN erru.cgr_request.error_code IS 'ERRU ErrorNotification statusCode (InvalidFormat, InvalidData, Timeout, ServerError, Other, ResponseNotCorrelated, DuplicateRequest, DuplicateResponse) for error_notification, answer_rejected and error_notification_sent. NULL otherwise.';
COMMENT ON COLUMN erru.cgr_request.error_message IS 'Diagnostic text for status = error: the Hub statusMessage for typed errors, our own technical English text otherwise. Never shown to the user as it is, the UI maps error_type and error_code to Estonian text and shows this as technical detail.';

ALTER TABLE erru.cgr_request
    ADD CONSTRAINT chk_cgr_error_type CHECK (
        error_type IS NULL
        OR (status = 'error' AND (
              (direction = 'outgoing' AND error_type IN ('error_notification', 'no_response'))
           OR (direction = 'incoming' AND error_type IN ('error_notification_sent', 'answer_expired', 'answer_rejected'))))
    );

-- An incoming message that fails before (or without) a valid business request has no complete search block, yet
-- the failure must stay visible. Only a typed incoming error row may lack the 7A/7B block.
ALTER TABLE erru.cgr_request DROP CONSTRAINT chk_cgr_search_choice;
ALTER TABLE erru.cgr_request ADD CONSTRAINT chk_cgr_search_choice CHECK (
    (direction = 'incoming' AND status = 'error' AND error_type IS NOT NULL)
    OR (
        COALESCE(btrim(tm_family_name), '') <> ''
        AND COALESCE(btrim(tm_first_name), '') <> ''
        AND tm_date_of_birth IS NOT NULL
    )
    OR (
        COALESCE(btrim(certificate_number), '') <> ''
        AND certificate_issue_date IS NOT NULL
        AND COALESCE(btrim(certificate_issue_country), '') <> ''
    )
);

-- The "sent" rows the no-response sweep looks at.
CREATE INDEX IF NOT EXISTS idx_cgr_outgoing_sent ON erru.cgr_request (created_at) WHERE direction = 'outgoing' AND status = 'sent';

-- Append one error snapshot on top of the given latest snapshot. Shared by the three writers below.
CREATE OR REPLACE FUNCTION erru.cgr_append_error(v erru.cgr_request, p_type TEXT, p_code TEXT, p_message TEXT)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY INSERT INTO erru.cgr_request (
    cgr_request_key, version, direction, status, business_case_id, technical_id, workflow_id, sent_at,
    cgr_from, cgr_to, originating_authority, request_source, request_purpose,
    tm_first_name, tm_family_name, tm_date_of_birth, tm_place_of_birth,
    tm_first_name_search_key, tm_family_name_search_key,
    certificate_number, certificate_issue_date, certificate_issue_country,
    member_states, handler_personal_code, handler_name, error_message, error_type, error_code, created_by
  ) VALUES (
    v.cgr_request_key, v.version + 1, v.direction, 'error', v.business_case_id, v.technical_id, v.workflow_id, v.sent_at,
    v.cgr_from, v.cgr_to, v.originating_authority, v.request_source, v.request_purpose,
    v.tm_first_name, v.tm_family_name, v.tm_date_of_birth, v.tm_place_of_birth,
    v.tm_first_name_search_key, v.tm_family_name_search_key,
    v.certificate_number, v.certificate_issue_date, v.certificate_issue_country,
    v.member_states, v.handler_personal_code, v.handler_name,
    NULLIF(left(btrim(COALESCE(p_message, '')), 500), ''), p_type, NULLIF(left(btrim(COALESCE(p_code, '')), 50), ''), 'system'
  ) RETURNING erru.cgr_request.cgr_request_key, erru.cgr_request.business_case_id::TEXT,
              erru.cgr_request.version, erru.cgr_request.status::TEXT;
END $$;

-- Hub ErrorNotification -> the request it is about. Header/@workflowId is the key (the Hub copies it from the
-- message it rejects); Body/@businessCaseId is the fallback for an outgoing request. The technicalId of the
-- original message is only inside OriginalMessage and is not used. A request that already has its answer
-- (responded) is left alone: one member state failing must not turn the answers of the others into an error.
CREATE OR REPLACE FUNCTION erru.cgr_record_hub_error(p_workflow UUID, p_business_case TEXT, p_code TEXT, p_message TEXT)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT)
LANGUAGE plpgsql AS $$
DECLARE v erru.cgr_request%ROWTYPE; v_key BIGINT; v_type TEXT;
BEGIN
  IF p_workflow IS NOT NULL THEN
    SELECT r.cgr_request_key INTO v_key FROM erru.cgr_request r
      WHERE r.workflow_id = p_workflow ORDER BY r.created_at DESC, r.id DESC LIMIT 1;
  END IF;
  IF v_key IS NULL AND COALESCE(p_business_case, '') <> '' THEN
    SELECT r.cgr_request_key INTO v_key FROM erru.cgr_request r
      WHERE r.business_case_id = p_business_case AND r.direction = 'outgoing'
      ORDER BY r.created_at DESC, r.id DESC LIMIT 1;
  END IF;
  IF v_key IS NULL THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('erru.cgr:' || v_key, 0));
  SELECT * INTO v FROM erru.cgr_request r WHERE r.cgr_request_key = v_key
    ORDER BY r.version DESC, r.id DESC LIMIT 1;
  IF v.direction = 'outgoing' THEN
    IF NOT (v.status IN ('sending', 'send_unknown', 'sent') OR (v.status = 'error' AND v.error_type = 'no_response')) THEN RETURN; END IF;
    v_type := 'error_notification';
  ELSE
    IF v.status NOT IN ('received', 'answered') THEN RETURN; END IF;
    v_type := 'answer_rejected';
  END IF;
  RETURN QUERY SELECT * FROM erru.cgr_append_error(v, v_type, p_code, p_message);
END $$;

-- Our own failure on an incoming request: the answer expired, was rejected, or was replaced by an ErrorNotification.
-- When the request was never stored (it failed before the business flow, or the Hub window had passed) the error
-- row is built from the receipt (erru.xml_inbox.request_json), so the failure is visible next to the other requests.
-- Idempotent: nothing is written for a request that is already in error. Never raises (it runs inside the inbox
-- queue statement): a failure is a warning in the database log.
CREATE OR REPLACE FUNCTION erru.cgr_record_inbound_error(p_technical UUID, p_type TEXT, p_code TEXT, p_message TEXT)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT)
LANGUAGE plpgsql AS $$
DECLARE
  v erru.cgr_request%ROWTYPE; v_key BIGINT; i erru.xml_inbox%ROWTYPE; j JSONB;
  v_case TEXT; v_from TEXT; v_sent TIMESTAMPTZ;
  v_first TEXT; v_family TEXT; v_dob DATE; v_place TEXT; v_cert TEXT; v_cert_date DATE; v_cert_country TEXT;
  v_auth TEXT; v_source TEXT; v_purpose TEXT;
BEGIN
  IF p_technical IS NULL THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('erru.cgr.inbound:' || p_technical::TEXT, 0));
  SELECT r.cgr_request_key INTO v_key FROM erru.cgr_request r
    WHERE r.technical_id = p_technical AND r.direction = 'incoming'
    ORDER BY r.created_at DESC, r.id DESC LIMIT 1;
  IF v_key IS NOT NULL THEN
    SELECT * INTO v FROM erru.cgr_request r WHERE r.cgr_request_key = v_key ORDER BY r.version DESC, r.id DESC LIMIT 1;
    IF v.status NOT IN ('received', 'answered') THEN RETURN; END IF;
    RETURN QUERY SELECT * FROM erru.cgr_append_error(v, p_type, p_code, p_message);
    RETURN;
  END IF;

  SELECT * INTO i FROM erru.xml_inbox x WHERE x.technical_id = p_technical AND x.message_type = 'CheckGoodRepute_Request';
  IF NOT FOUND THEN RETURN; END IF;
  v_case := left(COALESCE(NULLIF(btrim(i.business_case_id), ''), '-'), 36);
  BEGIN
    j := i.request_json::JSONB;
    v_from := upper(btrim(COALESCE(jsonb_path_query_first(j, '$.Header."@from"') #>> '{}', '')));
    v_from := CASE WHEN v_from ~ '^[A-Z]{2}$' THEN v_from END;
    v_first := upper(left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedTransportManager.TransportManagerNameDetails."@firstName"') #>> '{}', '')), 100));
    v_family := upper(left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedTransportManager.TransportManagerNameDetails."@familyName"') #>> '{}', '')), 100));
    v_place := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedTransportManager.TransportManagerNameDetails."@placeOfBirth"') #>> '{}', '')), 200);
    v_cert := upper(left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedTransportManager.TransportManagerCertificateDetails."@certificateNumber"') #>> '{}', '')), 100));
    v_cert_country := upper(left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body.SearchedTransportManager.TransportManagerCertificateDetails."@certificateIssueCountry"') #>> '{}', '')), 2));
    v_auth := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body."@originatingAuthority"') #>> '{}', '')), 50);
    v_source := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body."@requestSource"') #>> '{}', '')), 30);
    v_purpose := left(btrim(COALESCE(jsonb_path_query_first(j, '$.Body."@requestPurpose"') #>> '{}', '')), 30);
    BEGIN v_dob := NULLIF(jsonb_path_query_first(j, '$.Body.SearchedTransportManager.TransportManagerNameDetails."@dateOfBirth"') #>> '{}', '')::DATE;
    EXCEPTION WHEN OTHERS THEN v_dob := NULL; END;
    BEGIN v_cert_date := NULLIF(jsonb_path_query_first(j, '$.Body.SearchedTransportManager.TransportManagerCertificateDetails."@certificateIssueDate"') #>> '{}', '')::DATE;
    EXCEPTION WHEN OTHERS THEN v_cert_date := NULL; END;
    BEGIN v_sent := NULLIF(jsonb_path_query_first(j, '$.Header."@sentAt"') #>> '{}', '')::TIMESTAMPTZ;
    EXCEPTION WHEN OTHERS THEN v_sent := NULL; END;
    IF v_cert_country !~ '^[A-Z]{2}$' THEN v_cert_country := NULL; END IF;
  EXCEPTION WHEN OTHERS THEN
    v_from := NULL; v_first := NULL; v_family := NULL; v_place := NULL; v_cert := NULL; v_cert_country := NULL;
    v_auth := NULL; v_source := NULL; v_purpose := NULL; v_dob := NULL; v_cert_date := NULL; v_sent := NULL;
  END;
  RETURN QUERY INSERT INTO erru.cgr_request (
    cgr_request_key, version, direction, status, business_case_id, technical_id, workflow_id, sent_at,
    cgr_from, cgr_to, originating_authority, request_source, request_purpose,
    tm_first_name, tm_family_name, tm_date_of_birth, tm_place_of_birth,
    certificate_number, certificate_issue_date, certificate_issue_country,
    error_message, error_type, error_code, created_by
  ) VALUES (
    nextval('erru.seq_cgr_request_key'), 1, 'incoming', 'error', v_case, i.technical_id, i.workflow_id, v_sent,
    v_from, 'EE', NULLIF(v_auth, ''), NULLIF(v_source, ''), NULLIF(v_purpose, ''),
    NULLIF(v_first, ''), NULLIF(v_family, ''), v_dob, NULLIF(v_place, ''),
    NULLIF(v_cert, ''), v_cert_date, v_cert_country,
    NULLIF(left(btrim(COALESCE(p_message, '')), 500), ''), p_type, NULLIF(left(btrim(COALESCE(p_code, '')), 50), ''), 'system'
  ) RETURNING erru.cgr_request.cgr_request_key, erru.cgr_request.business_case_id::TEXT,
              erru.cgr_request.version, erru.cgr_request.status::TEXT;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'erru.cgr_record_inbound_error failed for technical_id %: %', p_technical, SQLERRM;
  RETURN;
END $$;

-- Outgoing requests the Hub accepted ("sent") and nobody answered within p_minutes become error / no_response. This is
-- a safety net: normally the Hub sends a Timeout ErrorNotification first (erru.cgr_record_hub_error). send_unknown is not
-- touched (the transmission itself is uncertain, a person has to check it) and neither is responded (answers are never
-- changed). Only the newest snapshot counts, so a request that was resent or answered in the meantime is skipped.
CREATE OR REPLACE FUNCTION erru.cgr_mark_no_response(p_minutes INTEGER, p_limit INTEGER DEFAULT 200)
RETURNS TABLE (id BIGINT, business_case_id TEXT, version INTEGER, status TEXT)
LANGUAGE plpgsql AS $$
DECLARE k BIGINT; v erru.cgr_request%ROWTYPE;
BEGIN
  FOR k IN
    -- Only rows that are still the newest snapshot: an answered request keeps its old "sent" row, and without this
    -- filter such rows would fill the limit for ever and newer unanswered requests would never be looked at.
    SELECT s.cgr_request_key FROM erru.cgr_request s
     WHERE s.direction = 'outgoing' AND s.status = 'sent' AND s.created_at < now() - make_interval(mins => GREATEST(p_minutes, 1))
       AND NOT EXISTS (SELECT 1 FROM erru.cgr_request n
                        WHERE n.cgr_request_key = s.cgr_request_key AND (n.version, n.id) > (s.version, s.id))
     ORDER BY s.cgr_request_key LIMIT GREATEST(LEAST(COALESCE(p_limit, 200), 1000), 1)
  LOOP
    PERFORM pg_advisory_xact_lock(hashtextextended('erru.cgr:' || k, 0));
    SELECT * INTO v FROM erru.cgr_request r WHERE r.cgr_request_key = k ORDER BY r.version DESC, r.id DESC LIMIT 1;
    CONTINUE WHEN v.status <> 'sent' OR v.created_at >= now() - make_interval(mins => GREATEST(p_minutes, 1));
    RETURN QUERY SELECT * FROM erru.cgr_append_error(v, 'no_response', NULL, 'No answer from the member state within ' || GREATEST(p_minutes, 1) || ' minutes of the Hub accepting the request');
  END LOOP;
END $$;

-- A late answer is still an answer: it turns a no_response error back into responded.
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
  IF NOT (v.status IN ('sending','send_unknown','sent','responded') OR (v.status = 'error' AND v.error_type = 'no_response')) THEN RETURN; END IF;
  -- Replace an answered member state in place so its position (and therefore replay equality) stays
  -- stable; entries of member states not seen before are appended in arrival order.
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

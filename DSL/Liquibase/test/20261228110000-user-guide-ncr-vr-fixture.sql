-- liquibase formatted sql
-- changeset ljvis:20261228110000 ignore:true splitStatements:false
--
-- Kasutusjuhendi näidisandmed: saabunud NCR-teade, millest luuakse välisriigi rikkumise
-- kontrollkaart (docs/screenshots/capture.mjs, võte user-guide/ncr-vr-kaart).
-- Kõik andmed on väljamõeldud. Esimesel rikkumisel on kaks määratud karistust, et näha
-- oleks ka lisakaristuse ülekandumine. Iga käivitus lisab uue teate, millel kontrollkaarti
-- veel ei ole, sest seose loomist tagasi võtta ei saa.
--
DO $$
DECLARE
    v_key BIGINT := nextval('erru.seq_ncr_message_key');
BEGIN
    INSERT INTO erru.ncr_message (
        ncr_message_key, version, direction, status,
        business_case_id, technical_id, workflow_id, sent_at, ncr_from, ncr_to,
        originating_authority, request_source, request_purpose,
        transport_undertaking_name, community_licence_number,
        vehicle_registration_number, vehicle_registration_country,
        check_result, check_date, minor_infringement, serious_infringements,
        created_by
    ) VALUES (
        v_key, 1, 'incoming', 'received',
        'LV-NCR-2026-' || lpad(v_key::TEXT, 6, '0'), gen_random_uuid(), gen_random_uuid(),
        TIMESTAMP '2026-12-14 09:30:00', 'LV', 'EE',
        'Valsts policija', 'CA', 'Control',
        'Näidis Veod OÜ', 'EE-KL-004217',
        '123ABC', 'EE',
        'Fail', DATE '2026-12-10',
        '{"dateOfInfringement":"2026-12-10","numberOfInfringements":2}'::JSONB,
        '[{"category":"MSI","infringementType":"101","dateOfInfringement":"2026-12-09","detectionCheckDate":"2026-12-10","appealPossible":true,"penaltiesImposed":[{"penaltyImposedIdentifier":1,"finalDecisionDate":"2026-12-11","penaltyTypeImposed":"202","isExecuted":"Yes"},{"penaltyImposedIdentifier":2,"finalDecisionDate":"2026-12-11","penaltyTypeImposed":"204","isExecuted":"Yes","startDate":"2026-12-10","endDate":"2026-12-11"}],"penaltiesRequested":[{"penaltyRequestedIdentifier":1,"penaltyTypeRequested":"303","duration":30}]}]'::JSONB,
        'system'
    );
END $$;

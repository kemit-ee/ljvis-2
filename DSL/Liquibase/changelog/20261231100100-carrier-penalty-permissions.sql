-- liquibase formatted sql
-- changeset ljvis:20261231100100 ignore:true splitStatements:false
--
-- Vedaja karistamise vormi õigused, kasutajagrupp "PPA vedaja menetleja" ja FORM_TYPE väärtus.
-- Super Admin Group saab õigused uue snapshot-reana; teistele gruppidele annab need haldur
-- grupihalduse vaates. Korduskäivitus midagi ei muuda.

DO $$
DECLARE
    v_perms TEXT[] := ARRAY['carrier_penalty_form.read', 'carrier_penalty_form.write'];
    v_org   BIGINT;
    v_clf   BIGINT;
BEGIN
    INSERT INTO users.permission (code, description, created_by) VALUES
        ('carrier_penalty_form.read',  'Vedaja karistamise vormi andmete lugemine', 'ljvis2'),
        ('carrier_penalty_form.write', 'Vedaja karistamise vormi loomine, täitmine, salvestamine ja kinnitamine', 'ljvis2')
    ON CONFLICT (code) DO NOTHING;

    INSERT INTO users.user_group (user_group_key, name, organisations, permissions, created_by)
    SELECT user_group_key, name, organisations,
           permissions || ARRAY(SELECT p FROM unnest(v_perms) AS p WHERE NOT (p = ANY(latest.permissions))),
           'ljvis2'
    FROM (
        SELECT DISTINCT ON (user_group_key) user_group_key, name, organisations, permissions
        FROM users.user_group
        WHERE name = 'Super Admin Group'
        ORDER BY user_group_key, created_at DESC
    ) latest
    WHERE NOT (latest.permissions @> v_perms);

    SELECT id INTO v_org FROM users.organisation WHERE code = 'PPA';
    IF NOT EXISTS (SELECT 1 FROM users.user_group WHERE name = 'PPA vedaja menetleja') THEN
        INSERT INTO users.user_group (user_group_key, name, organisations, permissions, created_by)
        VALUES (
            nextval('users.seq_user_group_key'),
            'PPA vedaja menetleja',
            CASE WHEN v_org IS NULL THEN '{}'::BIGINT[] ELSE ARRAY[v_org] END,
            v_perms || ARRAY['compound_form.read', 'sp_driver_form.read', 'sp_teammate_form.read',
                             'classifier.read', 'xtee.query', 'xtee.query.rahvastikuregister'],
            'ljvis2'
        );
    END IF;

    SELECT classifier_key INTO v_clf FROM classifier.classifier WHERE code = 'FORM_TYPE' LIMIT 1;
    IF v_clf IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM classifier.classifier_value WHERE classifier_key = v_clf AND code = 'CARRIER_PENALTY'
    ) THEN
        INSERT INTO classifier.classifier_value
            (classifier_value_key, classifier_key, code, name, valid_from, valid_until, parent_key, description, created_by)
        VALUES (nextval('classifier.seq_classifier_value_key'), v_clf, 'CARRIER_PENALTY',
                'Vedaja, veokorraldusjuhi ja tegevjuhi karistamise vorm', CURRENT_DATE, NULL, NULL,
                'DASHBOARD_MANUAL_ADD', 'ljvis2');
    END IF;
END $$;

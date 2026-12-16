-- liquibase formatted sql
-- changeset ljvis:20261229170000 ignore:true splitStatements:false
--
-- Eraldi õigus "Ettevõtte raskest rikkumisest teavitamine": linnuke ja nupp
-- "Teavita vedajat rikkumisest". Seni käis teavitamine kaasas vormi kirjutusõigusega.
-- Lisatakse kataloogi ja Super Admin Group-ile (append-only snapshot); teistele
-- gruppidele omistab õiguse haldur grupihalduse vaates.

DO $$
BEGIN
    INSERT INTO users.permission (code, description, created_by) VALUES
        ('carrier_notification.send', 'Ettevõtte raskest rikkumisest teavitamine', 'ljvis2')
    ON CONFLICT (code) DO NOTHING;

    INSERT INTO users.user_group (user_group_key, name, organisations, permissions, created_by)
    SELECT
        user_group_key,
        name,
        organisations,
        permissions || ARRAY['carrier_notification.send']::TEXT[],
        'ljvis2'
    FROM (
        SELECT DISTINCT ON (user_group_key)
            user_group_key, name, organisations, permissions
        FROM users.user_group
        WHERE name = 'Super Admin Group'
        ORDER BY user_group_key, created_at DESC
    ) latest
    WHERE NOT ('carrier_notification.send' = ANY(permissions));
END $$;

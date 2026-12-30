-- liquibase formatted sql
-- changeset ljvis:20261231120000 ignore:true splitStatements:false
--
-- Tableau view'd vastavusse juhendiga (docs/planning/Tableau_guidlines.md): kaks parandust ja kuus uut view'd.
-- ADR-009 turvamudel: tavaline view töötab omaniku õigustega, GRANT ainult tableau skeemis.
-- Uutes view'des ei ole isikuandmeid ega vabatekste. Kustutatud ja eemaldatud vormid jätab välja forms.form_search.
--

CREATE OR REPLACE VIEW tableau.form_overview AS
SELECT
  fs.form_type,
  fs.form_key,
  fs.compound_form_key,
  CASE
    WHEN fs.form_type = 'tram_control_card'  THEN 'TRAM'
    WHEN fs.form_type = 'labour_inspection'  THEN 'TI'
    WHEN fs.form_type = 'foreign_violation'  THEN org.code::text
    WHEN fs.form_type = 'good_repute'        THEN NULL
    ELSE 'PPA'
  END                                             AS authority,
  fs.form_number,
  fs.status,
  (fs.status = 'published')                       AS is_published,
  fs.main_date,
  EXTRACT(YEAR FROM fs.main_date)::int            AS main_year,
  fs.county                                       AS county_key,
  county_cv.value_name                            AS county_name,
  fs.vehicle_reg_nr,
  fs.company_reg_code,
  fs.company_name,
  fs.inspector_org_id,
  org.name                                        AS inspector_organisation_name,
  fs.inspector_name,
  fs.has_violation,
  btrim(regexp_replace(coalesce(fs.driver_search, ''), '\S*[0-9]\S*\s*', '', 'g')) AS driver_search_names,
  fs.vr_reporting_country_code,
  fs.vr_sanction_code,
  fs.created_at
FROM forms.form_search fs
LEFT JOIN LATERAL (
  SELECT value_name
  FROM tableau.classifier_value_current
  WHERE classifier_code = 'EHAK'
    AND (value_code = fs.county OR classifier_value_key::text = fs.county)
  LIMIT 1
) county_cv ON true
LEFT JOIN LATERAL (
  SELECT name, code
  FROM users.organisation
  WHERE code = fs.inspector_org_id OR id::text = fs.inspector_org_id
  LIMIT 1
) org ON true;

COMMENT ON VIEW tableau.form_overview IS 'Üks rida per kontrollvorm (kõik tüübid). authority = järelevalveasutuse kood: TRAM (TRAM kontrollkaart), TI (Tööinspektsiooni kontrollakt), PPA (koondvorm, selle alamvormid ja juriidilise isiku rikkumise vorm); välisriigi rikkumise kontrollkaardil koostaja asutuse kood; hea maine vormil NULL, sest asutust vormil ei ole. driver_search_names = isikunimed ilma isikukoodideta. is_published filtriks. Aluseks dashboardidele.';

CREATE OR REPLACE VIEW tableau.foreign_violation_result AS
SELECT
  latest.foreign_violation_form_key                          AS form_key,
  latest.form_number,
  latest.status,
  (latest.status = 'published')                               AS is_published,
  latest.inspection_date,
  EXTRACT(YEAR FROM latest.inspection_date)::int              AS inspection_year,
  latest.reporting_country_code,
  latest.vehicle_country_code,
  latest.company_reg_code,
  latest.company_name,
  v.code                                                       AS violation_code,
  CASE
    WHEN v.code ~ '^MSI' THEN 'MSI'
    WHEN v.code ~ '^VSI' THEN 'VSI'
    WHEN v.code ~ '^SI'  THEN 'SI'
    ELSE NULL
  END                                                          AS severity_group,
  v.sanction_code,
  v.sanction_notes,
  v.recommended_measure_code,
  v.recommended_measure_notes,
  latest.created_at,
  v.requested_penalty_codes
FROM (
  SELECT DISTINCT ON (foreign_violation_form_key)
    foreign_violation_form_key,
    form_number,
    status,
    inspection_date,
    reporting_country_code,
    vehicle_country_code,
    company_reg_code,
    company_name,
    violations,
    created_at
  FROM forms.foreign_violation_form
  WHERE status <> 'deleted'
  ORDER BY foreign_violation_form_key, created_at DESC
) latest
CROSS JOIN LATERAL (
  SELECT
    (e ->> 'code')                       AS code,
    (e ->> 'sanctionCode')                AS sanction_code,
    (e ->> 'sanctionNotes')               AS sanction_notes,
    (e ->> 'recommendedMeasureCode')      AS recommended_measure_code,
    (e ->> 'recommendedMeasureNotes')     AS recommended_measure_notes,
    CASE WHEN jsonb_typeof(e -> 'requestedPenaltyCodes') = 'array' THEN
      (SELECT string_agg(p, ',' ORDER BY p)
       FROM jsonb_array_elements_text(e -> 'requestedPenaltyCodes') p)
    END                                   AS requested_penalty_codes
  FROM jsonb_array_elements(COALESCE(latest.violations, '[]'::JSONB)) e
) v;

COMMENT ON VIEW tableau.foreign_violation_result IS 'Välisriigi rikkumise kontrollkaardi rikkumised, üks rida per rikkumine. JOIN tableau.form_overview (form_type = ''foreign_violation'', form_key). severity_group tuletatud violation_code prefiksist (MSI/VSI/SI). requested_penalty_codes = NCR-teates taotletud karistuste koodid komaga eraldatult (klassifikaator NCR_PENALTY_TYPE_REQUESTED). Rikkumisteta kaarte siin ei ole.';

CREATE VIEW tableau.violation_line AS
SELECT
  fs.form_type,
  fs.form_key,
  fs.compound_form_key,
  fs.form_number,
  fs.status,
  (fs.status = 'published')                       AS is_published,
  fs.main_date,
  EXTRACT(YEAR FROM fs.main_date)::int            AS main_year,
  fs.vehicle_reg_nr,
  fs.company_reg_code,
  fs.company_name,
  src.regulation,
  -- Vanem kuju hoiab koodi ilma raskusastmeta ("302" + "MSI"); ühtlustatud kujule "MSI302".
  CASE WHEN v.code ~ '^[0-9]+$' AND v.severity IN ('MSI', 'VSI', 'SI', 'MI')
       THEN v.severity || v.code ELSE v.code END  AS violation_code,
  COALESCE(v.severity, substring(v.code FROM '^(MSI|VSI|SI|MI)')) AS severity_code
FROM (
  SELECT 'sp_driver'::text AS form_type, f.sp_driver_form_key AS form_key, x.regulation, x.items
  FROM (
    SELECT DISTINCT ON (sp_driver_form_key) *
    FROM forms.sp_driver_form
    ORDER BY sp_driver_form_key, created_at DESC, id DESC
  ) f
  CROSS JOIN LATERAL (VALUES
    ('561/2006'::text, f.violations_561_2006),
    ('165/2014'::text, f.violations_165_2014),
    ('2002/15/EÜ'::text, f.violations_2002_15),
    ('593/2008'::text, f.violations_593_2008),
    ('2020/1057'::text, f.violations_2020_1057),
    ('kabotaaž'::text, f.cabotage_violations)
  ) AS x(regulation, items)
  UNION ALL
  SELECT 'sp_teammate'::text AS form_type, f.sp_teammate_form_key AS form_key, x.regulation, x.items
  FROM (
    SELECT DISTINCT ON (sp_teammate_form_key) *
    FROM forms.sp_teammate_form
    ORDER BY sp_teammate_form_key, created_at DESC, id DESC
  ) f
  CROSS JOIN LATERAL (VALUES
    ('561/2006'::text, f.violations_561_2006),
    ('165/2014'::text, f.violations_165_2014),
    ('2002/15/EÜ'::text, f.violations_2002_15),
    ('593/2008'::text, f.violations_593_2008),
    ('2020/1057'::text, f.violations_2020_1057),
    ('kabotaaž'::text, f.cabotage_violations)
  ) AS x(regulation, items)
  UNION ALL
  SELECT 'tram_control_card'::text AS form_type, f.tram_control_card_key AS form_key, x.regulation, x.items
  FROM (
    SELECT DISTINCT ON (tram_control_card_key) *
    FROM forms.tram_control_card
    ORDER BY tram_control_card_key, created_at DESC, id DESC
  ) f
  CROSS JOIN LATERAL (VALUES
    ('561/2006'::text, f.violations_561_2006),
    ('165/2014'::text, f.violations_165_2014),
    ('2002/15/EÜ'::text, f.violations_2002_15),
    ('593/2008'::text, f.violations_593_2008),
    ('2020/1057'::text, f.violations_2020_1057),
    ('kabotaaž'::text, f.cabotage_violations)
  ) AS x(regulation, items)
  UNION ALL
  SELECT 'carrier_penalty'::text AS form_type, f.carrier_penalty_form_key AS form_key, x.regulation, x.items
  FROM (
    SELECT DISTINCT ON (carrier_penalty_form_key) *
    FROM forms.carrier_penalty_form
    ORDER BY carrier_penalty_form_key, created_at DESC, id DESC
  ) f
  CROSS JOIN LATERAL (VALUES
    ('561/2006'::text, f.violations_561_2006),
    ('165/2014'::text, f.violations_165_2014),
    ('2002/15/EÜ'::text, f.violations_2002_15),
    ('593/2008'::text, f.violations_593_2008),
    ('2020/1057'::text, f.violations_2020_1057)
  ) AS x(regulation, items)
) src
JOIN forms.form_search fs ON fs.form_type = src.form_type AND fs.form_key = src.form_key
CROSS JOIN LATERAL (
  SELECT
    NULLIF(COALESCE(NULLIF(e ->> 'violationCode', ''), NULLIF(e ->> 'violation_code', ''), e ->> 'level3Code'), '') AS code,
    NULLIF(COALESCE(NULLIF(e ->> 'severityCode', ''), NULLIF(e ->> 'severity_code', ''), e ->> 'severity'), '')     AS severity,
    lower(COALESCE(e ->> 'isDetected', e ->> 'is_detected', 'true'))                                                  AS is_detected
  FROM jsonb_array_elements(CASE WHEN jsonb_typeof(src.items) = 'array' THEN src.items ELSE '[]'::jsonb END) e
) v
WHERE v.code IS NOT NULL
  AND v.is_detected <> 'false';

COMMENT ON VIEW tableau.violation_line IS 'Sõidu- ja puhkeaja, muude veo-eeskirjade ning kabotaaži rikkumised, üks rida per tuvastatud rikkumine. form_type: sp_driver, sp_teammate, tram_control_card, carrier_penalty. regulation = EL õigusakt või kabotaaž. JOIN tableau.form_overview (form_type, form_key).';

CREATE VIEW tableau.adr_dangerous_good AS
SELECT
  fs.form_type,
  fs.form_key,
  fs.compound_form_key,
  fs.form_number,
  fs.status,
  (fs.status = 'published')                       AS is_published,
  fs.main_date,
  EXTRACT(YEAR FROM fs.main_date)::int            AS main_year,
  fs.vehicle_reg_nr,
  fs.company_reg_code,
  fs.company_name,
  fs.has_violation,
  g ->> 'unNumber'                                AS un_number,
  g ->> 'packagingGroup'                          AS packaging_group,
  CASE WHEN q.txt ~ '^[0-9]+([.][0-9]+)?$' THEN q.txt::numeric END AS quantity,
  g ->> 'unitCode'                                AS unit_code
FROM (
  SELECT DISTINCT ON (adr_form_key) adr_form_key, dangerous_goods
  FROM forms.adr_form
  ORDER BY adr_form_key, created_at DESC, id DESC
) a
JOIN forms.form_search fs ON fs.form_type = 'adr' AND fs.form_key = a.adr_form_key
CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(a.dangerous_goods) = 'array' THEN a.dangerous_goods ELSE '[]'::jsonb END) g
CROSS JOIN LATERAL (
  SELECT replace(regexp_replace(COALESCE(g ->> 'quantity', ''), '\s', '', 'g'), ',', '.') AS txt
) q;

COMMENT ON VIEW tableau.adr_dangerous_good IS 'Ohtliku veose (ADR) vormi kaubad, üks rida per kaup. quantity on NULL, kui sisestatud kogus ei ole arv. Koguseid ei tohi liita üle eri unit_code väärtuste (klassifikaator ADR_QUANTITY_UNIT).';

CREATE VIEW tableau.adr_infringement_record AS
SELECT
  fs.form_type,
  fs.form_key,
  fs.compound_form_key,
  fs.form_number,
  fs.status,
  (fs.status = 'published')                       AS is_published,
  fs.main_date,
  EXTRACT(YEAR FROM fs.main_date)::int            AS main_year,
  fs.vehicle_reg_nr,
  fs.company_reg_code,
  fs.company_name,
  i.checkpoint_code,
  r ->> 'riskCategory'                            AS risk_category,
  r ->> 'adrReference'                            AS adr_reference,
  r ->> 'reg2016403Code'                          AS reg_2016_403_code,
  r ->> 'reg2016403Severity'                      AS reg_2016_403_severity,
  (SELECT string_agg(p, ',' ORDER BY p)
   FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(r -> 'responsibleParticipants') = 'array'
                                       THEN r -> 'responsibleParticipants' ELSE '[]'::jsonb END) p) AS responsible_participants
FROM (
  SELECT DISTINCT ON (adr_form_key) adr_form_key, infringements, other_infringements
  FROM forms.adr_form
  ORDER BY adr_form_key, created_at DESC, id DESC
) a
JOIN forms.form_search fs ON fs.form_type = 'adr' AND fs.form_key = a.adr_form_key
CROSS JOIN LATERAL (
  SELECT c ->> 'checkpointCode' AS checkpoint_code, c -> 'records' AS records
  FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.infringements) = 'array' THEN a.infringements ELSE '[]'::jsonb END) c
  WHERE c ->> 'inspectionStatus' = 'C' AND c ->> 'infringementDetected' = 'true'
  UNION ALL
  SELECT NULL, o -> 'records'
  FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.other_infringements) = 'array' THEN a.other_infringements ELSE '[]'::jsonb END) o
) i
CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(i.records) = 'array' THEN i.records ELSE '[]'::jsonb END) r;

COMMENT ON VIEW tableau.adr_infringement_record IS 'Ohtliku veose (ADR) vormi tuvastatud rikkumised, üks rida per rikkumiskirje. checkpoint_code = kontrollkaardi punkt (klassifikaator ADR_CONTROL_CHECKPOINT), NULL muu rikkumise korral.';

CREATE VIEW tableau.carrier_penalty AS
SELECT
  f.carrier_penalty_form_key                      AS form_key,
  f.form_number,
  f.version,
  f.status,
  (f.status = 'published')                        AS is_published,
  f.subject_type,
  f.company_reg_code,
  f.company_name,
  f.company_country_code,
  f.compound_form_key,
  f.compound_form_number,
  f.control_date,
  EXTRACT(YEAR FROM f.control_date)::int          AS control_year,
  f.vehicle_reg_nr,
  f.violation_start_date,
  f.violation_end_date,
  f.proceeding_type,
  f.proceeding_start_date,
  f.proceeding_unit,
  (NULLIF(btrim(f.enforcement_decision), '') IS NOT NULL) AS has_enforcement_decision,
  f.created_at
FROM (
  SELECT DISTINCT ON (carrier_penalty_form_key) *
  FROM forms.carrier_penalty_form
  ORDER BY carrier_penalty_form_key, created_at DESC, id DESC
) f
WHERE f.status <> 'deleted';

COMMENT ON VIEW tableau.carrier_penalty IS 'Juriidilise isiku rikkumise vorm, üks rida per vorm, kehtiv seis. Karistatud isiku ja menetleja andmeid ei sisalda. Rikkumised: tableau.violation_line (form_type = ''carrier_penalty'').';

CREATE VIEW tableau.company_risk_score_current AS
SELECT DISTINCT ON (company_reg_code)
  company_reg_code,
  company_name,
  risk_score,
  risk_band_code,
  total_controls,
  g_factor,
  window_start,
  window_end,
  calculation_trigger,
  algorithm_version,
  created_at                                      AS calculated_at
FROM risk.company_risk_score
ORDER BY company_reg_code, created_at DESC, id DESC;

COMMENT ON VIEW tableau.company_risk_score_current IS 'Ettevõtte viimane arvutatud riskiskoor, üks rida per registrikood. risk_score on NULL, kui kontrolle ei ole.';

CREATE VIEW tableau.erru_message AS
SELECT
  'CTUD'::text                                      AS message_type,
  m.ctud_request_key                             AS message_key,
  m.direction::text                               AS direction,
  m.status::text                                  AS status,
  (m.status = 'error')                            AS is_error,
  m.business_case_id::text                        AS business_case_id,
  m.ctud_from::text                                AS country_from,
  m.ctud_to::text                                  AS country_to,
  m.request_source::text                          AS request_source,
  m.request_purpose::text                         AS request_purpose,
  m.response_status_code::text                    AS response_status_code,
  m.sent_at,
  m.first_created_at,
  m.created_at                                    AS updated_at
FROM (
  SELECT DISTINCT ON (ctud_request_key) *,
    min(created_at) OVER (PARTITION BY ctud_request_key) AS first_created_at
  FROM erru.ctud_request
  ORDER BY ctud_request_key, created_at DESC, id DESC
) m
UNION ALL
SELECT
  'CGR'::text                                      AS message_type,
  m.cgr_request_key                             AS message_key,
  m.direction::text                               AS direction,
  m.status::text                                  AS status,
  (m.status = 'error')                            AS is_error,
  m.business_case_id::text                        AS business_case_id,
  m.cgr_from::text                                AS country_from,
  m.cgr_to::text                                  AS country_to,
  m.request_source::text                          AS request_source,
  m.request_purpose::text                         AS request_purpose,
  NULL::text                    AS response_status_code,
  m.sent_at,
  m.first_created_at,
  m.created_at                                    AS updated_at
FROM (
  SELECT DISTINCT ON (cgr_request_key) *,
    min(created_at) OVER (PARTITION BY cgr_request_key) AS first_created_at
  FROM erru.cgr_request
  ORDER BY cgr_request_key, created_at DESC, id DESC
) m
UNION ALL
SELECT
  'RSI'::text                                      AS message_type,
  m.rsi_message_key                             AS message_key,
  m.direction::text                               AS direction,
  m.status::text                                  AS status,
  (m.status = 'error')                            AS is_error,
  m.business_case_id::text                        AS business_case_id,
  m.rsi_from::text                                AS country_from,
  m.rsi_to::text                                  AS country_to,
  m.request_source::text                          AS request_source,
  m.request_purpose::text                         AS request_purpose,
  m.response_status_code::text                    AS response_status_code,
  m.sent_at,
  m.first_created_at,
  m.created_at                                    AS updated_at
FROM (
  SELECT DISTINCT ON (rsi_message_key) *,
    min(created_at) OVER (PARTITION BY rsi_message_key) AS first_created_at
  FROM erru.rsi_message
  ORDER BY rsi_message_key, created_at DESC, id DESC
) m
UNION ALL
SELECT
  'NCR'::text                                      AS message_type,
  m.ncr_message_key                             AS message_key,
  m.direction::text                               AS direction,
  m.status::text                                  AS status,
  (m.status = 'error')                            AS is_error,
  m.business_case_id::text                        AS business_case_id,
  m.ncr_from::text                                AS country_from,
  m.ncr_to::text                                  AS country_to,
  m.request_source::text                          AS request_source,
  m.request_purpose::text                         AS request_purpose,
  m.response_status_code::text                    AS response_status_code,
  m.sent_at,
  m.first_created_at,
  m.created_at                                    AS updated_at
FROM (
  SELECT DISTINCT ON (ncr_message_key) *,
    min(created_at) OVER (PARTITION BY ncr_message_key) AS first_created_at
  FROM erru.ncr_message
  ORDER BY ncr_message_key, created_at DESC, id DESC
) m;

COMMENT ON VIEW tableau.erru_message IS 'ERRU sõnumid (CTUD, CGR, RSI, NCR), üks rida per sõnum, kehtiv seis. direction: outgoing/incoming. country_to = ZZ tähendab päringut kõigile liikmesriikidele. Isikuandmeid ega vastuse sisu ei sisalda.';

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'kemit_andmelaadija') THEN
    EXECUTE 'GRANT SELECT ON tableau.violation_line TO kemit_andmelaadija';
    EXECUTE 'GRANT SELECT ON tableau.adr_dangerous_good TO kemit_andmelaadija';
    EXECUTE 'GRANT SELECT ON tableau.adr_infringement_record TO kemit_andmelaadija';
    EXECUTE 'GRANT SELECT ON tableau.carrier_penalty TO kemit_andmelaadija';
    EXECUTE 'GRANT SELECT ON tableau.company_risk_score_current TO kemit_andmelaadija';
    EXECUTE 'GRANT SELECT ON tableau.erru_message TO kemit_andmelaadija';
  END IF;
END $$;

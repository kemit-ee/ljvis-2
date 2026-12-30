-- liquibase formatted sql
-- changeset ljvis:20261231120000-rollback ignore:true splitStatements:false
--
-- Taastab view'de varasema kuju.
--
DROP VIEW IF EXISTS tableau.erru_message;
DROP VIEW IF EXISTS tableau.company_risk_score_current;
DROP VIEW IF EXISTS tableau.carrier_penalty;
DROP VIEW IF EXISTS tableau.adr_infringement_record;
DROP VIEW IF EXISTS tableau.adr_dangerous_good;
DROP VIEW IF EXISTS tableau.violation_line;

CREATE OR REPLACE VIEW tableau.form_overview AS
SELECT
  fs.form_type,
  fs.form_key,
  fs.compound_form_key,
  CASE WHEN fs.form_type = 'tram_control_card' THEN 'TRAM' ELSE 'PPA' END AS authority,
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
  regexp_replace(coalesce(fs.driver_search, ''), '[0-9]{6,}', '', 'g') AS driver_search_names,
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
  SELECT name
  FROM users.organisation
  WHERE code = fs.inspector_org_id OR id::text = fs.inspector_org_id
  LIMIT 1
) org ON true;

COMMENT ON VIEW tableau.form_overview IS 'Üks rida per kontrollvorm (kõik tüübid). authority = PPA/TRAM. is_published filtriks. Aluseks dashboardidele.';

DROP VIEW IF EXISTS tableau.foreign_violation_result;
CREATE VIEW tableau.foreign_violation_result AS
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
  latest.created_at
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
    (e ->> 'recommendedMeasureNotes')     AS recommended_measure_notes
  FROM jsonb_array_elements(COALESCE(latest.violations, '[]'::JSONB)) e
) v;

COMMENT ON VIEW tableau.foreign_violation_result IS 'Rikkumisepõhine detailvaade forms.foreign_violation_form.violations JSONB-ist lahti keritud (üks rida per rikkumine). Aluseks form_key = tableau.form_overview.form_key (WHERE authority=''PPA'' vms). severity_group tuletatud violation_code prefiksist (MSI/VSI/SI). Kaarte, kus violations on tühi (pole rikkumisi), selles vaates ei kuvata — need on nähtavad tableau.form_overview kaudu (has_violation).';

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'kemit_andmelaadija') THEN
    EXECUTE 'GRANT SELECT ON tableau.foreign_violation_result TO kemit_andmelaadija';
  END IF;
END $$;

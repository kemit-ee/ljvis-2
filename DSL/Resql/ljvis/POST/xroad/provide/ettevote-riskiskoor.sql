/*
description: 'X-tee EttevoteRiskiskoor (v1): ettevõtete viimased riskiskoorid (risk.company_risk_score on ainult lisatav
  ajalootabel) lehekülgede kaupa. Valikulised filtrid on registrikood ja värv (ERRU kood Grey/Green/Amber/Red). Ilma
  filtriteta jäävad välja ettevõtted, kelle viimasel real skoor puudub. Alati tuleb vähemalt üks rida: tühja lehe korral
  on registrikood NULL ja kokku näitab leitud ettevõtete koguarvu. Arvutuse kuupäev on Eesti ajavööndis.'
namespace: xroad
params:
  registrikood:
    type: string
    required: false
  riskiskoori_varv:
    type: string
    required: false
  limit:
    type: integer
    required: true
  offset:
    type: integer
    required: true
returns:
- name: kokku
  type: number
  nullable: false
- name: registrikood
  type: string
  nullable: true
- name: nimi
  type: string
  nullable: true
- name: riskiskoor
  type: string
  nullable: true
- name: riskiskoori_varv
  type: string
  nullable: true
- name: arvutuse_kuupaev
  type: string
  nullable: true
*/
WITH latest AS (
  SELECT DISTINCT ON (company_reg_code)
    company_reg_code,
    company_name,
    risk_score,
    CASE risk_band_code
      WHEN 'Roheline' THEN 'Green'
      WHEN 'Kollane'  THEN 'Amber'
      WHEN 'Punane'   THEN 'Red'
      ELSE 'Grey'
    END AS band_erru,
    created_at
  FROM risk.company_risk_score
  WHERE COALESCE(:registrikood, '') = '' OR company_reg_code = :registrikood
  ORDER BY company_reg_code, created_at DESC, id DESC
), filtered AS (
  -- filtrid rakenduvad viimasele reale: varasem värv või skoor ettevõtet loendisse ei too
  SELECT *
  FROM latest
  WHERE (COALESCE(:riskiskoori_varv, '') = '' OR band_erru = :riskiskoori_varv)
    AND (COALESCE(:registrikood, '') <> '' OR COALESCE(:riskiskoori_varv, '') <> '' OR risk_score IS NOT NULL)
), page AS (
  SELECT *
  FROM filtered
  ORDER BY company_reg_code
  LIMIT :limit::INTEGER OFFSET :offset::INTEGER
)
SELECT
  (SELECT COUNT(*)::INTEGER FROM filtered) AS kokku,
  company_reg_code AS registrikood,
  company_name     AS nimi,
  risk_score       AS riskiskoor,
  band_erru        AS riskiskoori_varv,
  to_char(created_at AT TIME ZONE 'Europe/Tallinn', 'YYYY-MM-DD') AS arvutuse_kuupaev
FROM page
UNION ALL
-- tühja lehe korral üks rida ainult koguarvuga
SELECT (SELECT COUNT(*)::INTEGER FROM filtered), NULL, NULL, NULL, NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM page)
ORDER BY registrikood;

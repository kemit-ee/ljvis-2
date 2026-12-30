#!/usr/bin/env python3
"""Kontrollib, et Tableau juhend ja `tableau` skeemi view'd vastavad teineteisele.

Kasutus: check_tableau_guide.py -- <psql käsk>
Kõik käib tehingutes, mis pööratakse tagasi.
"""
from pathlib import Path
import re
import subprocess
import sys

ROLE = "kemit_andmelaadija"
GUIDE = Path(__file__).resolve().parents[2] / "docs/planning/Tableau_guidlines.md"
PSQL = [*sys.argv[sys.argv.index("--") + 1:], "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1"]

# Sünteetilised read servajuhtumite jaoks: mõlemad rikkumise kujud, tuvastamata rikkumine,
# arvuks mitteteisendatav kogus ja kaks riskiskoori samal ettevõttel.
FIXTURE = """
SET LOCAL session_replication_role = replica;
INSERT INTO forms.compound_form (compound_form_key, form_number, control_year, template_version, status, revision, authority, control_date,
  control_time, control_country_code, inspector_first_name, inspector_last_name, inspector_organisation_id, inspector_unit, inspector_profession, drivers)
VALUES (990000001, 'koond-test', 2026, 1, 'published', 1, 'PPA', '2026-01-02',
  '10:00', 'EE', 'Test', 'Ametnik', 'PPA', '-', '-',
  '[{"personal_code_ee":"12345678901","personal_code_foreign":"AB-1234","first_name":"Mari","last_name":"Näidis"}]');
CREATE TEMP TABLE c ON COMMIT DROP AS SELECT 990000001::bigint AS k;
INSERT INTO forms.adr_form (adr_form_key, compound_form_key, sub_form_number, status, revision, dangerous_goods, infringements, other_infringements)
SELECT 990000001, k, 'adr-test', 'published', 1,
  '[{"unNumber":"1203","quantity":"1 200,5","unitCode":"l"},{"unNumber":"1202","quantity":"palju","unitCode":"l"}]',
  '[{"checkpointCode":"P17","inspectionStatus":"C","infringementDetected":true,"records":[{"reg2016403Severity":"VSI","responsibleParticipants":["F","C"]}]},
    {"checkpointCode":"P18","inspectionStatus":"NA","infringementDetected":false,"records":[]}]',
  '[{"title":"Muu","records":[{"riskCategory":"III"}]}]' FROM c;
INSERT INTO forms.sp_driver_form (sp_driver_form_key, compound_form_key, sub_form_number, template_version, status, transport_type, revision, violations_561_2006, cabotage_violations)
SELECT 990000001, k, 'sp-test', 1, 'published', 'goods', 1,
  '[{"severity":"MSI","level3Code":"302"},{"violationCode":"VSI101","severityCode":"VSI","isDetected":"true"},{"violationCode":"SI1","severityCode":"SI","isDetected":"false"}]',
  '[{"violationCode":"VSI869","severityCode":"VSI"}]' FROM c;
INSERT INTO risk.company_risk_score (company_reg_code, company_name, risk_score, risk_band_code, total_controls, g_factor, window_start, window_end, calculation_trigger, algorithm_version, created_at, created_by)
SELECT 'TEST-RISK', 'Test', s, 'Hall', 1, 1, '2026-01-01', '2026-12-31', 'admin', 'test', now() + s * interval '1 second', 'test'
FROM (VALUES (1), (2)) v(s);
"""
EXPECTED = [
    ("select string_agg(coalesce(quantity::text,'-'), ',' order by un_number) from tableau.adr_dangerous_good where form_key = 990000001", "-,1200.5"),
    ("select string_agg(coalesce(checkpoint_code,'-')||':'||responsible_participants, ',' order by checkpoint_code) from tableau.adr_infringement_record where form_key = 990000001 and checkpoint_code is not null", "P17:C,F"),
    ("select count(*) from tableau.adr_infringement_record where form_key = 990000001", "2"),
    ("select string_agg(violation_code||'/'||severity_code, ',' order by violation_code) from tableau.violation_line where form_type = 'sp_driver' and form_key = 990000001", "MSI302/MSI,VSI101/VSI,VSI869/VSI"),
    ("select string_agg(risk_score::int::text, ',') from tableau.company_risk_score_current where company_reg_code = 'TEST-RISK'", "2"),
    ("select driver_search_names from tableau.form_overview where form_type = 'compound' and form_key = 990000001", "mari näidis"),
    ("select count(*) from tableau.form_overview where driver_search_names ~ '[0-9]'", "0"),
    ("select count(*) from tableau.form_overview where form_type = 'labour_inspection' and authority is distinct from 'TI'", "0"),
]


def run(sql, role=ROLE, setup=""):
    set_role = f"SET LOCAL ROLE {role};" if role else ""
    return subprocess.run(PSQL, text=True, capture_output=True,
                          input=f"BEGIN;\n{setup}\n{set_role}\n{sql.strip().rstrip(';')};\nROLLBACK;\n")


def main():
    errors = []
    text = GUIDE.read_text(encoding="utf-8")
    blocks = [(text[:m.start()].count("\n") + 1, m[1]) for m in re.finditer(r"```sql\n(.*?)```", text, re.S)]
    if not blocks:
        errors.append("juhendis ei ole ühtegi SQL-näidet")
    for line, sql in blocks:
        result = run(sql)
        if result.returncode:
            errors.append(f"{GUIDE.name}:{line}: {result.stderr.strip()}")

    listed = set(re.findall(r"^\| `tableau\.(\w+)` \|", text, re.M))
    result = run("select relname from pg_class where relnamespace = 'tableau'::regnamespace and relkind in ('v','m')", role="")
    actual = set(result.stdout.split())
    if listed != actual:
        errors.append(f"juhendi vaadete tabel erineb baasist: {sorted(listed ^ actual)} {result.stderr.strip()}")
    for view in sorted(actual):
        result = run(f"select * from tableau.{view} limit 1")
        if result.returncode:
            errors.append(f"tableau.{view}: {result.stderr.strip()}")
    for schema in ("forms", "users", "erru", "risk", "classifier"):
        result = run(f"select has_schema_privilege('{ROLE}', '{schema}', 'USAGE')", role="")
        if result.stdout.strip() != "f":
            errors.append(f"rollil {ROLE} ei tohi olla õigust skeemile {schema}: {result.stdout.strip()} {result.stderr.strip()}")

    for sql, expected in EXPECTED:
        result = run(sql, setup=FIXTURE)
        if result.returncode or result.stdout.strip() != expected:
            errors.append(f"{sql}\n  oodatud {expected!r}, saadud {result.stdout.strip()!r} {result.stderr.strip()}")

    if errors:
        print("\n".join(f"❌ {e}" for e in errors))
        return 1
    print(f"✅ Tableau juhend: {len(blocks)} SQL-näidet, {len(actual)} view'd ja {len(EXPECTED)} sisukontrolli korras")
    return 0


if __name__ == "__main__":
    sys.exit(main())

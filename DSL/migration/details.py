"""Form detail mappings from legacy checkbox and field keys to LJVIS2 columns.

Every mapping here is backed by the legacy form definition. Keys that are not
listed stay visible as `unmapped_eav` findings; nothing is guessed.
"""
import csv
import re
from pathlib import Path

CHECKED = ('on', 'true', '1')

# LJVIS1 TransportInterruptionOptionClassifierGenerator: the checkbox names are
# the INTERRUPTION_BASES classifier codes.
INTERRUPTION_BASES = tuple(f'autovs_51_lg3_p{n}' for n in range(1, 5))


def checked(values, key, finding, form_id):
    """True for a ticked legacy checkbox; unexpected content is reported."""
    entries = {str(v).strip().lower() for v, _, _ in values.get(key, []) if v is not None and str(v).strip()}
    if entries - {*CHECKED, 'off', 'false', '0'}:
        finding(form_id, 'unknown_checkbox_value', f'{key}: unsupported checkbox value')
    return bool(entries & set(CHECKED))


def interruption(values, finding, form_id):
    return {'legal_bases': [code for code in INTERRUPTION_BASES if checked(values, code, finding, form_id)]}


# violation-mapping.csv holds the confirmed rows of docs/migration/violation-mapping-confirmed.csv.
with (Path(__file__).resolve().parent / 'violation-mapping.csv').open(encoding='utf-8') as _file:
    VIOLATIONS = list(csv.DictReader(_file, delimiter=';'))
CLASSIFIERS = {'parts_defects': 'TECHNICAL_CHECK', 'document_checks': 'DOC_RIGHT_CHECK'}
TARGET_FORMS = {'sp_driver_form': 'Roadworthiness2012', 'sp_teammate_form': 'Roadworthiness2012',
                'vehicle_technical_form': 'RoadControlCard2012', 'trailer_technical_form': 'RoadControlCard2012'}


def load_classifiers(cur):
    """{classifier: {value_key: (code, name, description, parent_key)}}, latest snapshots."""
    cur.execute("""WITH c AS (SELECT DISTINCT ON (classifier_key) classifier_key, code FROM classifier.classifier
            ORDER BY classifier_key, created_at DESC, id DESC)
        SELECT DISTINCT ON (v.classifier_value_key) c.code, v.classifier_value_key, v.code, v.name, v.description, v.parent_key
        FROM classifier.classifier_value v JOIN c USING (classifier_key)
        WHERE c.code IN ('DRIVING_VIOLATION', 'TECHNICAL_CHECK', 'DOC_RIGHT_CHECK', 'EU_INFRINGEMENT')
        ORDER BY v.classifier_value_key, v.created_at DESC, v.id DESC""")
    result = {}
    for classifier, key, code, name, description, parent in cur.fetchall():
        result.setdefault(classifier, {})[key] = (code, name, description, parent)
    return result


def path_of(values, key):
    """Root-first chain of (code, name, description) for one classifier value."""
    chain, seen = [], set()
    while key in values and key not in seen:
        seen.add(key)
        code, name, description, key = values[key]
        chain.insert(0, (code, name, description))
    return chain


def find_path(values, code, tree):
    """The single classifier path ending in `code` (and matching `tree`, when given)."""
    paths = [path_of(values, key) for key, value in values.items() if value[0] == code]
    if tree:
        paths = [p for p in paths if '>'.join(step[0] for step in p) == tree]
    return paths[0] if len(paths) == 1 else None


def document_check(path):
    """The entry shape the drive-and-rest form stores for a document check."""
    (l1, l1_name, _), (l2, l2_name, l2_description), (l3, l3_name, severity) = path
    return {'level1Code': l1, 'level1Name': l1_name, 'level2Code': l2, 'level2Name': l2_name,
            'level2Description': l2_description or '', 'level3Code': l3, 'level3Name': l3_name,
            'severity': severity or '', 'severityCode': severity or '', 'violationCode': l3,
            'documentCode': l2, 'documentName': l2_name}


def violations(table, values, classifiers, finding, form_id):
    """Ticked violation and defect checkboxes as {column: [entries]}.

    A legacy alias and its EU code are two checkboxes for one violation, so
    entries are unique per column and classifier path.
    """
    transport = {str(v).strip() for v, _, _ in values.get('Veoliik', []) if v}
    columns, seen = {}, set()
    for row in VIOLATIONS:
        key, column = row['legacy_key'], row['target_column']
        if row['form_type'] != TARGET_FORMS.get(table) or not checked(values, key, finding, form_id):
            continue
        if row['transport_type']:
            if len(transport) != 1:
                finding(form_id, 'unresolved_transport_type', f'{key}: code depends on a single Veoliik value')
                continue
            if row['transport_type'] not in transport:
                continue
        path = find_path(classifiers.get(CLASSIFIERS.get(column, 'DRIVING_VIOLATION'), {}), row['code'], row['tree'])
        if not path or (column == 'document_checks' and len(path) != 3):
            finding(form_id, 'classifier_value_missing', f'{key}: {row["code"]} not found in the target classifier')
            continue
        # A defect ticked with two severities is two records, not one.
        severity = re.match(r'(VO|OV|EOV)_', key)
        identity = (column, tuple(step[0] for step in path), severity[1] if column == 'parts_defects' else None)
        if identity in seen:
            continue
        seen.add(identity)
        if column == 'document_checks':
            entry = document_check(path)
        elif column == 'parts_defects':
            entry = {'partCode': path[0][0], 'defectCode': path[-1][0], 'severity': severity[1]}
        else:
            entry = {'violationCode': path[-1][0], 'severityCode': path[-1][2] or '', 'isDetected': 'true'}
        columns.setdefault(column, []).append(entry)
    return columns


# LJVIS1 PenaltyClassifierGenerator -> FOREIGN_VIOLATION_SANCTION_OPTIONS (frontend constants.ts).
# Confiscation is not the same as preventing use of the vehicle, so it goes to "MUU" with a note.
SANCTIONS = {'ok': ('EI_RAKENDATA', None), 'HOIATUS': ('HOIATUS', None),
             'KABVEO_KEELD': ('KABOTAAŽVEO AJUTINE KEELAMINE', None), 'TRAHV': ('TRAHV', None),
             'LIIKLEMISKEELD': ('LIIKLEMISKEELD', None), 'KONFISKEERIMINE': ('MUU', 'Sõiduki konfiskeerimine'),
             'MUU': ('MUU', None)}
# LJVIS1 OtherCountryPenaltyGenerator -> FOREIGN_VIOLATION_RECOMMENDED_MEASURE_OPTIONS; only options with
# the same wording are mapped, "Ühenduse tegevusloa teatud ajaks peatamine" has none and goes to "MUU".
MEASURES = {'ok': ('PUUDUVAD', None), 'HOIATUS': ('HOIATUS', None),
            'KOIK_YHENDUS_TEGEVUSLUBA_PEATATUD': ('UHENDUSE_TEGEVUSLOA_PEATAMINE', None),
            'KOIK_YHENDUS_TEGEVUSLUBA_KEHTETU': ('UHENDUSE_TEGEVUSLUBA_KEHTETUKS', None),
            'YHENDUS_TEGEVUSLUBA_PEATATUD': ('MUU', 'Ühenduse tegevusloa teatud ajaks peatamine'),
            'YHENDUS_TEGEVUSLUBA_KEHTETU': ('TEGEVUSLUBA_KEHTETUKS', None),
            'JUHITUNNISTUSE_KEELD': ('JUHITUNNISTUSEST_KEELDUMINE', None),
            'JUHITUNNISTUSE_KEHTETU': ('JUHITUNNISTUS_KEHTETUKS', None), 'Muu': ('MUU', None)}
FOREIGN_KEYS = {'otsus', 'OtherCountryOtsus', 'PenaltyClassifier_MUU_Note',
                'OtherCountryPenaltyClassifier_MUU_Note', 'Notes', 'TeadeInserted.Date'}
EU_CODE = re.compile(r'(?:MSI|VSI|SI)\d+')
# EU_INFRINGEMENT codes of the target; the LJVIS1 checkboxes are named by the same codes.
EU_CODES = set((Path(__file__).resolve().parent / 'eu-infringement-codes.txt').read_text().split())


def foreign(values, classifiers, finding, form_id, get, parsed_date):
    """Sanction, recommended measure, EU infringements, notes and entry date of ForeignViolate."""
    data, texts = {}, {}
    for column, key, table, note_key in (('sanction_code', 'otsus', SANCTIONS, 'PenaltyClassifier_MUU_Note'),
                                         ('recommended_measure_code', 'OtherCountryOtsus', MEASURES,
                                          'OtherCountryPenaltyClassifier_MUU_Note')):
        choice, note = get(key), get(note_key)
        if choice is None:
            if note:
                choice = 'MUU'
        elif choice not in table:
            finding(form_id, 'unmapped_foreign_choice', f'{key}: {choice}')
            continue
        if choice is None:
            continue
        data[column], extra = table[choice]
        texts[column] = '\n'.join(part for part in (extra, note) if part) or None
    data['sanction_notes'] = texts.get('sanction_code')
    data['recommended_measure_notes'] = texts.get('recommended_measure_code')
    data['notes'] = get('Notes')
    entered = parsed_date(get('TeadeInserted.Date'))
    if entered:
        data['data_entry_date'] = entered
    known = {code for code, _, _, _ in classifiers.get('EU_INFRINGEMENT', {}).values()}
    ticked = []
    for key in sorted(values):
        if key in EU_CODES and checked(values, key, finding, form_id):
            if key in known:
                ticked.append({'code': key})
            else:
                finding(form_id, 'classifier_value_missing', f'EU_INFRINGEMENT: {key}')
    data['violations'] = ticked
    return data


def consumed_keys(form_type):
    if form_type == 'ForeignViolate':
        return FOREIGN_KEYS | EU_CODES
    if form_type == 'TransportInterruption':
        return set(INTERRUPTION_BASES)
    return {row['legacy_key'] for row in VIOLATIONS if row['form_type'] == form_type}


def build(table, values, classifiers, summary, finding, form_id):
    """Extra column values for one target row. `summary` is the technical parts summary."""
    if table == 'kv_form':
        return interruption(values, finding, form_id)
    columns = violations(table, values, classifiers, finding, form_id)
    if columns.get('parts_defects'):
        # A recorded defect implies the part was checked (same rule as the form).
        parts = {part['partCode']: dict(part) for part in summary}
        for defect in columns['parts_defects']:
            parts[defect['partCode']] = {'partCode': defect['partCode'], 'checked': True, 'hasDefect': True}
        columns['parts_summary'] = list(parts.values())
    return columns

"""Form detail mappings from legacy checkbox and field keys to LJVIS2 columns.

Every mapping here is backed by the legacy form definition. Keys that are not
listed stay visible as `unmapped_eav` findings; nothing is guessed.
"""
import csv
import re
from datetime import date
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


# LJVIS1 showed a different checkbox table for controls before this date and two
# keys meant something else then. None: no unambiguous code, left unmapped.
TABLE_2017 = date(2017, 8, 3)
BEFORE_2017 = {'art32_lg3_part1_4': ('MSI205', 'SOIDUMEERIKUD>SOIDUMEERIKUD_09>MSI205'),
               'art32_lg3_part2_4': None, 'art8_lg6_pA_3': None}


def violations(table, values, classifiers, finding, form_id, controlled):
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
        code, tree = row['code'], row['tree']
        if key in BEFORE_2017 and controlled and controlled < TABLE_2017:
            if not BEFORE_2017[key]:
                finding(form_id, 'unmapped_eav', f'{key}: no target code for the pre-2017 meaning')
                continue
            code, tree = BEFORE_2017[key]
        if row['transport_type']:
            if len(transport) != 1:
                finding(form_id, 'unresolved_transport_type', f'{key}: code depends on a single Veoliik value')
                continue
            if row['transport_type'] not in transport:
                continue
        path = find_path(classifiers.get(CLASSIFIERS.get(column, 'DRIVING_VIOLATION'), {}), code, tree)
        if not path or (column == 'document_checks' and len(path) != 3):
            finding(form_id, 'classifier_value_missing', f'{key}: {code} not found in the target classifier')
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
SANCTIONS = {'ok': ('KORRAS', None), 'HOIATUS': ('HOIATUS', None),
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


# LJVIS1 DangerousDelivery2012 -> forms.adr_form
ADR_CONTAINERS = {'Puistena': 'mahtlast', 'Paagis': 'paak', 'Pakituna': 'pakend'}
ADR_UNITS = {'kg': 'kg', 'l': 'l', 'm3': 'm3', 't': 't', 'tk': 'tk', 'pakendit': 'pakendit', 'ballooni': 'ballooni'}
ADDRESS_FIELDS = {'Country': 'countryCode', 'Region': 'county', 'City': 'city', 'Line1': 'street',
                  'PostalCode': 'postalCode'}
ADR_QUANTITY, ADR_UNIT = 'OhtlikeVeosteKogusVeoyksuseKohta', 'OhtlikeVeosteKogusVeoyksuseKohtaYhik'
# The new form has no consignor/consignee fields; they are kept as labelled lines in the notes.
PARTIES = (('Saatja', 'SenderCompany'), ('Saaja', 'RecieverCompany'))
PARTY_FIELDS = ('CompanyName', 'RegistryNumber', 'CompanyAddress.Country', 'CompanyAddress.Region',
                'CompanyAddress.City', 'CompanyAddress.Line1', 'CompanyAddress.Line2', 'CompanyAddress.PostalCode')
ADR_NOTES_LIMIT = 4000
ADR_KEYS = ({'OhtlikVeosOn', ADR_QUANTITY, ADR_UNIT, 'Notes', 'etoimik_rikkumine', 'etoimik_rikkumine_ended'}
            | {f'{prefix}.{name}' for prefix in ('LoadingAddress', 'DeliveryAddress') for name in (*ADDRESS_FIELDS, 'Line2')}
            | {f'{prefix}.{name}' for _, prefix in PARTIES for name in PARTY_FIELDS})


def address(prefix, get):
    result = {}
    for legacy, name in ADDRESS_FIELDS.items():
        parts = [get(f'{prefix}.{legacy}')]
        if legacy == 'Line1':
            parts.append(get(f'{prefix}.Line2'))
        value = ', '.join(part for part in parts if part)
        if value:
            result[name] = value
    return result or None


def adr(values, finding, form_id, get):
    """Transport mode, total quantity, loading places, parties, notes and e-file outcome."""
    mode = get('OhtlikVeosOn')
    if mode and mode not in ADR_CONTAINERS:
        finding(form_id, 'unmapped_adr_choice', f'OhtlikVeosOn: {mode}')
    quantity, unit = get(ADR_QUANTITY), get(ADR_UNIT)
    unit_code = ADR_UNITS.get(unit.rstrip('.').lower()) if unit else None
    if unit and not unit_code:
        finding(form_id, 'unmapped_adr_choice', f'{ADR_UNIT}: {unit}')
    lines = []
    for label, prefix in PARTIES:
        parts = [get(f'{prefix}.{name}') for name in PARTY_FIELDS]
        if any(parts):
            lines.append(f"{label}: {', '.join(part for part in parts if part)}")
    notes = '\n'.join(part for part in (get('Notes'), *lines) if part) or None
    if notes and len(notes) > ADR_NOTES_LIMIT:
        finding(form_id, 'oversized_adr_notes', f'notes exceed {ADR_NOTES_LIMIT} characters')
    data = {'container_types': [ADR_CONTAINERS[mode]] if mode in ADR_CONTAINERS else [],
            'last_load_address': address('LoadingAddress', get), 'next_load_address': address('DeliveryAddress', get),
            'notes': notes, 'enforcement_decision': get('etoimik_rikkumine'),
            'proceeding_closure_basis': get('etoimik_rikkumine_ended')}
    if quantity or unit_code:
        # The source holds one total per transport unit; UN number and packing group were never recorded.
        data['dangerous_goods'] = [{'unNumber': '', 'packagingGroup': '', 'quantity': quantity or '',
                                    'unitCode': unit_code or ''}]
    return data


def consumed_keys(form_type):
    if form_type == 'DangerousDelivery2012':
        return ADR_KEYS
    if form_type == 'ForeignViolate':
        return FOREIGN_KEYS | EU_CODES
    if form_type == 'TransportInterruption':
        return set(INTERRUPTION_BASES)
    return {row['legacy_key'] for row in VIOLATIONS if row['form_type'] == form_type}


def build(table, values, classifiers, summary, finding, form_id, controlled=None):
    """Extra column values for one target row. `summary` is the technical parts summary."""
    if table == 'kv_form':
        return interruption(values, finding, form_id)
    columns = violations(table, values, classifiers, finding, form_id, controlled)
    if columns.get('parts_defects'):
        # A recorded defect implies the part was checked (same rule as the form).
        parts = {part['partCode']: dict(part) for part in summary}
        for defect in columns['parts_defects']:
            parts[defect['partCode']] = {'partCode': defect['partCode'], 'checked': True, 'hasDefect': True}
        columns['parts_summary'] = list(parts.values())
    return columns

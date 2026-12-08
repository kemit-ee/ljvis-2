# LJVIS-2 — Functional Tests

Newman/Postman E2E tests for the full LJVIS-2 API stack.

---

## Quick start

### Prerequisites

```bash
npm install -g newman
```

---

## Running clean tests locally

`docker-compose.ci.yml` is an isolated clean-state stack — works identically
locally and on CI. The only difference is the **project name**, which keeps
volumes and networks separate from any other running stack.

```bash
# 1. Start a clean local test stack (separate from your dev docker-compose.yml)
docker compose -f docker-compose.ci.yml -p ljvis-local up -d --build

# 2. For Mac system use: wait ~60-90 s for all services to become healthy, then run all collections
tests/postman/run-all.sh tests/postman/ci-stack-environment.json
# 2.1 For Windows system use:
tests\postman\run-all.bat

# 3. Tear down and delete all volumes when done
docker compose -f docker-compose.ci.yml -p ljvis-local down -v
```

This stack runs on ports **9086** (Ruuter), **9087** (resql-ljvis), **9085** (TIM)
and is completely isolated from `docker-compose.yml` (ports 808x).

### Run a single collection

```bash
newman run tests/postman/collections/users.collection.json \
  -e tests/postman/ci-stack-environment.json
```

### Clean up test user between runs

The `POST /users/insert` test creates personal code `51001011234`. If you rerun
without tearing down volumes, delete it first:

```bash
PGPASSWORD=01234 psql -h localhost -p 5433 -U ljvis -d ljvis_db -c "
  DELETE FROM users.user_account WHERE personal_code = '51001011234';
"
```

### XTR SOAP in both directions

The CI stack service `xtr-inbound` runs the published `turnerrainer/xtr:0.5.0-rc`
image: inbound SOAP on port **9095**, internal outbound JSON on **9094**
(the `xtr` service stays a mock for the other X-tee dependencies).
The CI outbound route loops back through the SOAP provider and real LJVIS2 handlers.

The SOAP tests are part of every `run-all.sh` run. Requires `xmllint` and PyYAML. The SOAP collection and `tests/xtr/verify.py` check both
transport directions, the WSDL's XSD, stored data and repeated writes without
skipped contract checks. `tests/xtr/repeat_test.py` covers exact/changed/locked
repeats, concurrent first writes, REST v3, v1 `inspection_type` and RavenDB V2 ETL → SOAP;
`tests/xtr/bridge_test.py` runs the `xroad/soap/*` adapters
against JSON/empty/text/WSDL-violating backend answers in a temporary ruuter-internal
container. `tests/xtr/race_test.py` holds one writer's transaction open (UI `update.sql`/`delete.sql`,
e-toimik, X-tee repeat) and checks that history never forks (`revision`, changeset 20261208100000). See [XTR SOAP guide](../docs/xtee/09-xtr-soap.md) for targeted runs.

---

## How local vs CI differ

| | Local | CI (GitHub Actions) |
|---|---|---|
| Compose file | `docker-compose.ci.yml` | `docker-compose.ci.yml` |
| Project name | `-p ljvis-local` | `-p ljvis-ci` |
| Named volumes | `ljvis-local_ci-db-data` … | `ljvis-ci_ci-db-data` … |
| Env file | `ci-stack-environment.json` | `ci-stack-environment.json` |

They are identical in every other way.

---

## Running against the existing DEV stack

Use only when `docker-compose.yml` is already running and you want a quick
sanity check (not a clean state — not repeatable without manual cleanup).

```bash
tests/postman/run-all.sh tests/postman/dev-stack-environment.json
```

---

## Infrastructure

One database (`ljvis_db`), one RESQL service (`resql-ljvis`). All application
tables live in the `users`, `classifier`, and `audit` schemas. Liquibase manages the schema; the bootstrap
service seeds minimal test data after migrations.

| Constant | Value |
|---|---|
| `LJVIS_RESQL` | `http://resql-ljvis:8090/ljvis` |
| `LJVIS_USERS_RESQL` | (removed — merged into `LJVIS_RESQL`) |

---

## Environment files

| File | When to use | Ruuter port |
|---|---|---|
| `ci-stack-environment.json` | Local clean runs + CI | 9086 |
| `dev-stack-environment.json` | Against already-running `docker-compose.yml` | 8086 |

---

## Collection structure

Tests are split into **feature collections** under `tests/postman/collections/`.
Each collection is **self-contained** — it authenticates itself and resolves IDs
via API, with no shared state between collections.

```
tests/postman/
├── collections/
│   ├── adr-form.collection.json
│   ├── classifiers.collection.json
│   ├── driverest-forms.collection.json
│   ├── erru-cgr.collection.json
│   ├── erru-ctud.collection.json
│   ├── erru-ncr.collection.json
│   ├── erru-rsi.collection.json
│   ├── dashboard.collection.json
│   ├── form-search.collection.json
│   ├── good-repute-form.collection.json
│   ├── labour-inspection.collection.json
│   ├── organisations.collection.json
│   ├── permissions.collection.json
│   ├── technical-check-forms.collection.json
│   ├── transport-interruption.collection.json
│   ├── user-groups.collection.json
│   └── users.collection.json
├── ci-stack-environment.json
├── dev-stack-environment.json
├── run-all.sh
└── run-all.bat
```

`run-all.sh` (Linux/Mac) or `run-all.bat` (Windows) run them in order. To add a new feature, create a new
`<feature>.collection.json` in `collections/` and add it to both `run-all.sh` and `run-all.bat`.

| Collection | What it covers |
|---|---|
| **classifiers** | List (search/pagination), get (403/success), get-values (403/success with status), edit/update (403/422/200), values/insert (403/200), values/update (403/200) |
| **labour-inspection** | Create/edit/save (403, 422 required/future-date/max-length, 200 create+version=1), get (403/404/200), re-save (200, version increments), confirm (403, 200, already_confirmed 422, violations-present 422), edit-after-confirm (422 form_locked_after_confirm), delete (403/200, deleted still readable) |
| **erru-ctud** | CTUD outgoing requests (LJVIS2-138): draft create (200+403+422 validations), get (200/403/404), revise (403/422/200), list with filters (direction, name OR licence), send (403; DE Found/LV NotFound/PL Timeout/GR NotAvailable/FI error outcomes), resend, retry from error; inbound serving (Found/NotFound, replay dedup, 400 validations for missing fields). Creates its own data. |
| **erru-cgr** | CGR outgoing requests (LJVIS2-139, LJVIS2-140): draft create (7A name / 7B certificate / broadcast ZZ, 422 validations), revise (403/422/200), authZ (403 per role), send (broadcast ZZ→4 countries, single DE Found, FI error→retry), resend, inbound (name/certificate Found+Fit, replay dedup, 400 validations); list (filter AND-combined, broadcast ZZ display, outgoing-only, sorting). Creates its own isolated data. |
| **erru-ncr** | NCR outgoing requests (LJVIS2-62/-63): draft create (200+403+422 infringement_incomplete validations), get (200/403/404), revise (version increments, businessCaseId format NCR-EE-YYYY-NNNNN), Pass clears minorInfringement+seriousInfringements, not_editable on bogus BCI; inbound fixture (seeded via SQL): received→viewed auto-transition on first open (idempotent), response/save (403 without ncr.respond), penalty_coverage_incomplete validation (missing/duplicate coverage), isImposed=false strips penaltyTypeImposed. Creates its own outgoing drafts; inbound case seeded by Liquibase. |
| **xroad-soap-inbound** | XTR SOAP in both directions (`xtr-inbound`): all six operations, X-Road headers, faults, port isolation, JSON → SOAP → LJVIS2 → SOAP → JSON, XSD validation and persisted counters/violations/proceeding fields; no skipped checks. |
| **erru-rsi** | RSI outgoing requests (LJVIS2-147): draft create (200 initiated v1, businessCaseId EE-RSI-YYYY-NNNNN), get (200/403), revise (version increments, businessCaseId unchanged, not_editable on bogus id), optional driver block (firstName/familyName/licenceNumber/licenceCountry uppercased), identificationDetails JSONB round-trip (transport_undertaking + owner sub-types), checkedItems JSONB array round-trip, UPPERCASE transforms, permission boundaries (rsi.read/rsi.create, Org Admin no-send). Creates its own isolated data. |
| **technical-check-forms** | Vehicle/trailer technical check sub-forms (LJVIS2-72): edit/save (403, 422 required/max-length, 200 create+version=1), read/get (403/404/200), get-by-compound-form-key, re-save (version increments), confirm (403, 200, already_confirmed 422), trailer-only exclusion of vehicle codes (422 code_not_applicable_to_trailer), X-tee fields block (403, 422 before confirm, 200 after confirm, no version bump) |
| **transport-interruption** | Transport interruption sub-form (LJVIS2-74): edit/save (403, 422 required, 200 create+version=1), read/get (403/404/200), get-by-compound-form-key, re-save (version increments, all 4 legalBases codes), confirm (403, 200, already_confirmed 422), UPPERCASE transform of headerText/interruptionReason/personApplications/residenceAddressLine/terminationCondition |
| **adr-form** | ADR (ohtlik veos) sub-form (LJVIS2-141): edit/save (403, 422 required/max-length, 200 create+version=1), read/get (403/404/200), get-by-compound-form-key, re-save (version increments), confirm (403, 200, already_confirmed 422), X-tee fields block (403, 422 before confirm, 200 after confirm, no version bump), re-save after confirm still allowed |
| **driverest-forms** | Drive-rest driver + teammate sub-forms: edit/save (403 without sp_driver/teammate_form.write, 422 compoundFormKey required, 200 create+version=1), GET by id (403/404/200), GET get-by-compound-form-key, re-save while saved (version unchanged — no-bump rule), confirm (403, 200 status confirmed, already_confirmed 422), delete (403, 200, deleted form still readable with status=deleted). Self-contained: creates its own compound form + sub-forms. |
| **good-repute-form** | Hea maine (good repute) independent form (LJVIS2-136): edit/save (403, 422 required/future-date/conditional unfit dates + date ordering, 200 create+version=1), UPPERCASE transform of personalCode/firstName/lastName/placeOfBirth/certificateNumber, read/get (403/404/200), re-save while saved (version unchanged — no-bump rule), confirm (403, 200 version unchanged, already_confirmed 422), edit-after-confirm (422 form_locked_after_confirm) |
| **form-search** | Cross-entity form search (LJVIS2-9): 403 without any form read permission, unfiltered search (content+total), formType filter, companyName (ILIKE) filter, date-range inclusive/exclusive, pagination (pageSize=1), sorting, deleted-form hidden from results. Creates + deletes its own labour-inspection act. |
| **dashboard** | Officer dashboard (LJVIS2-37/LJVIS2-68): `GET /v1/dashboard/summary` unauthenticated 401, all 3 sections present, draft compound form + sub-form appear in `activeCompoundForms`/nested `subForms`, overdue general-proceeding deadline surfaces in `needsAttention`, TRAM control card deadline boundaries (KIIR 14/15 days, YLD 44/45 days), confirmed-but-unpublished compound form stays active, standalone draft act in `activeStandaloneForms`, `scope=organisation` silently falls back to `own` without `control_form.view_unpublished` (200, not 403) vs honoured for admin. The LJVIS2-68 "Kompleksvorm"/"Vormid" ("+ Lisa") menu is resolved client-side (FORM_TYPE classifier + permissions), no backend endpoint to cover. Creates + deletes its own compound form/sub-form/standalone act. |
| **citizen-representation** | Citizen dashboard's decoupled-from-activeRole model: `auth/representation/switch` regression (role=citizen-self without `registryCode` key must still be 200 — Rust Ruuter's `contains_key` allowlist check), role=company without registryCode → 400; `citizen/forms/search` scope=self (200) and scope=company (403 NOT_REPRESENTATIVE for an unrepresented company, 400 for invalid reg-code format); `citizen/risk-scores/controls` authorization (400 unauthenticated, 403 for an unrepresented company via `?q=`, 400 for invalid format). |
| **organisations** | `GET /organisations/list` — verify 3 seeded orgs (CBO, JUM, PPA) |
| **permissions** | `GET /permissions/list` — verify seeded permissions (39), check `user_group.update`, vehicle/trailer/transport-interruption/adr/good-repute form permissions present |
| **users** | List (admin/403), check-exists, insert (success/409/422/403), get, update, set-groups, get-groups |
| **user-groups** | List (admin/403), get, get-organisations/permissions/users, insert (success/422/403), get-available-users, update-name, set-organisations, set-permissions, add-users, delete-user |

### What each collection sets up internally

| Collection | Auth roles used | Setup queries |
|---|---|---|
| classifiers | Super Admin, No-perm (403 tests) | classifier ID |
| labour-inspection | Super Admin, No-perm (403 tests) | none — creates its own acts |
| erru-ctud | Super Admin (ctud.read+create+send), Org Admin (no send), No-perm (403 tests) | none — creates its own drafts |
| erru-cgr | Super Admin (cgr.read+create+send), Org Admin (no send), No-perm (403 tests) | none — creates its own drafts |
| erru-ncr | Super Admin (ncr.read+create+respond+send), No-perm (403 tests) | none — creates its own outgoing drafts; inbound case seeded by Liquibase fixture |
| erru-rsi | Super Admin (rsi.read+create+send), Org Admin (rsi.read+create, no send), No-perm (403 tests) | none — creates its own drafts |
| technical-check-forms | Super Admin, No-perm (403 tests) | none — creates its own compound form + sub-forms |
| transport-interruption | Super Admin, No-perm (403 tests) | none — creates its own compound form + sub-form |
| adr-form | Super Admin, No-perm (403 tests) | none — creates its own compound form + sub-form |
| driverest-forms | Super Admin, No-perm (403 tests) | none — creates its own compound form + sub-forms |
| good-repute-form | Super Admin, No-perm (403 tests) | none — creates its own independent forms |
| form-search | Super Admin, No-perm (403 tests) | none — creates and deletes its own labour-inspection act |
| dashboard | Super Admin, No-perm (403/scope-fallback tests) | none — creates and deletes its own compound form + sub-form + standalone act |
| organisations | Super Admin | — |
| permissions | Super Admin | — |
| users | Super Admin, No-perm (403 tests) | org ID, group ID |
| user-groups | Super Admin, No-perm (403 tests) | org ID, permission ID, group ID, seeded user ID |

---

## Seeded test data (tests/bootstrap/seed_test_data.sql)

Seed runs once after Liquibase migrations. It is idempotent (`WHERE NOT EXISTS`).

### Users

| Role | Personal code | Organisation | Group |
|---|---|---|---|
| Super Admin | `38001085718` | Politsei- ja Piirivalveamet (PPA) | Super Admin Group |

### Organisations

| Name | Code |
|---|---|
| CI Bootstrap Organisation | CBO |
| Justiitsministeerium | JUM |
| Politsei- ja Piirivalveamet | PPA |

### Groups (seeded by Liquibase)

| Group | Key permissions |
|---|---|
| Super Admin Group | `user.list.admin`, `user.read.admin`, `user.edit.admin`, `user_group.list.admin`, `user_group.update`, `organisation.list`, `permission.list`, `classifier.list`, `classifier.read`, `classifier.edit`, `classifier_value.edit`, `labour_inspection_form.write`, `labour_inspection_form.read`, `control_form.view_unpublished`, `control_form.delete` |
| Local Admin Group | `user.list.local`, `user.read.local`, `user.edit.local`, `user_group.list.local`, `user_group.update`, `classifier.list`, `classifier.read`, `classifier.edit`, `classifier_value.edit` |

### Classifiers

| Code | Name | Values |
|---|---|---|
| RTK | Riikide ja territooriumide klassifikaator | EE (Eesti), LV (Läti), LT (Leedu) |
| TEST | Test Classifier | — |

### Test-created data (cleaned up by `down -v`)

| What | Personal code / name |
|---|---|
| Inserted user (users collection) | `51001011234` |
| Inserted group (user-groups collection) | `Test Group CI` |
| Inserted classifier value (classifiers collection) | `TEST_CI` (code) |

---

## Adding new tests

1. Create `tests/postman/collections/<feature>.collection.json`.
2. Start with `[Auth]` login requests and `[Setup]` queries to resolve IDs.
3. Add the collection to `tests/postman/run-all.sh`.

See `.skills/generate-functional-tests/SKILL.md` for the full guide on
conventions, test case taxonomy, and JSON structure reference.

---

## Notes on the local-admin scenario (users collection)

The users collection includes an end-to-end scenario that tests org-scoped access:

1. Admin creates user `48001011236` in JUM → assigns to **Local Admin Group**
2. Local admin logs in → `GET /users/list` returns only JUM users (scope enforced by `user.list.local`)
3. Local admin inserts user `48001021232` in JUM
4. Local admin calls list again → new user is visible, count grew by 1

These users are created during the test run and cleaned up by `down -v`.
To clean manually (between runs without full teardown):

```bash
PGPASSWORD=01234 psql -h localhost -p 5433 -U ljvis -d ljvis_db -c "
  DELETE FROM users.user_account WHERE personal_code = ANY(ARRAY['48001011236','48001021232']);
"
```

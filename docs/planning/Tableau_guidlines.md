# Tableau ja LJVIS-2 andmebaas – juhend andmetiimile

Juhend kirjeldab, milliseid andmeid Tableau LJVIS-2 andmebaasist näeb ja kuidas neid kasutada. Kõik siinsed SQL-näited töötavad Tableau kasutaja õigustega; seda kontrollib CI (`tests/sql/check_tableau_guide.py`).

## 1. Ühendus ja õigused

| Teema | Kuidas |
|---|---|
| **Konnektor** | Tableau PostgreSQL-i konnektor |
| **Instants** | Read-replica, mitte põhibaas |
| **Kasutaja** | DevOps teeb kasutaja, kes kuulub rolli `kemit_andmelaadija`. Host, port, baasi nimi ja parool küsi samuti DevOpsilt |
| **Skeem** | Ainult `tableau`. Rollil ei ole ligipääsu skeemidele `forms`, `classifier`, `erru`, `risk` ega `users` |
| **Värskendus** | Vaikimisi öine Extract (full refresh). Vaated ise näitavad alati hetkeseisu |

Kui vajalikku andmevälja vaadetes ei ole, tuleb lisada uus `tableau` vaade (ADR-009). Alustabelitele õigusi ei anta, sest neis on isikukoodid.

## 2. Mida üks rida tähendab

LJVIS-2 ei muuda salvestatud ridu, vaid lisab iga muudatuse järel uue. `tableau` vaated on selle juba lahendanud: iga vormi, sõnumi või ettevõtte kohta on näha **ainult viimane seis** ja kustutatud vorme ei ole. `DISTINCT ON` päringuid ei ole vaja kirjutada.

- `form_key` koos veeruga `form_type` tähistab vormi. Ainult `form_key` ei ole unikaalne, sest eri vormitüüpidel võib olla sama number.
- Vaadetes on ka avalikustamata vormid. Ametliku statistika jaoks filtreeri `is_published`.
- Muudatuste ajalugu (nt mitu vormi oli mingil päeval mustandis) vaadetes ei ole.

## 3. Vaated

| Vaade | Üks rida on | Sisu |
|---|---|---|
| `tableau.form_overview` | vorm | Kõik vormitüübid: number, staatus, kuupäev, maakond, sõiduk, vedaja, asutus, `has_violation`. **Alusta siit** |
| `tableau.violation_line` | tuvastatud rikkumine | Sõidu- ja puhkeaja ning kabotaaži rikkumised: autojuhi ja meeskonnaliikme vorm, TRAM kontrollkaart, juriidilise isiku rikkumise vorm |
| `tableau.foreign_violation_result` | rikkumine | Välisriigi rikkumise kontrollkaardi rikkumised, tulemus, soovitatud meede ja NCR-teates taotletud karistused |
| `tableau.adr_infringement_record` | rikkumiskirje | Ohtliku veose vormi tuvastatud rikkumised kontrollkaardi punkti kaupa |
| `tableau.adr_dangerous_good` | ohtlik kaup | Ohtliku veose vormi kaubad, kogus ja ühik |
| `tableau.carrier_penalty` | vorm | Juriidilise isiku rikkumise vormi menetluse andmed |
| `tableau.administrative_procedure` | vorm | Haldusmenetluse kuupäevad ja otsus |
| `tableau.company_risk_score_current` | ettevõte | Viimane riskiskoor ja riskiriba |
| `tableau.erru_message` | sõnum | ERRU sõnumid: CTUD, CGR, RSI ja NCR |
| `tableau.classifier_value_current` | klassifikaatori väärtus | Koodide nimed |
| `tableau.ehak` | haldusüksus | Maakonnad, linnad ja vallad |
| `tableau.organisation` | asutus | Asutuse nimi ja kood |

Iga vaate täpsem kirjeldus on andmebaasis:

```sql
SELECT c.relname AS vaade, obj_description(c.oid) AS kirjeldus
FROM pg_class c
WHERE c.relnamespace = 'tableau'::regnamespace AND c.relkind = 'v'
ORDER BY 1;
```

### Vormitüübid

| `form_type` | Vorm | `authority` |
|---|---|---|
| `compound` | Koondvorm | `PPA` |
| `sp_driver`, `sp_teammate` | Autojuhi ja meeskonnaliikme sõidu- ja puhkeaja vorm | `PPA` |
| `vehicle_technical`, `trailer_technical` | Mootorsõiduki ja haagise tehnonõuetele vastavuse vorm | `PPA` |
| `adr` | Ohtliku veose vorm | `PPA` |
| `kv` | Autoveo katkestamise vorm | `PPA` |
| `carrier_penalty` | Juriidilise isiku rikkumise vorm | `PPA` |
| `tram_control_card` | Transpordiameti kontrollkaart | `TRAM` |
| `labour_inspection` | Tööinspektsiooni kontrollakt | `TI` |
| `foreign_violation` | Välisriigi rikkumise kontrollkaart | koostaja asutuse kood; tühi, kui asutus on märkimata |
| `good_repute` | Hea maine vorm | tühi, sest vormil asutust ei ole |

Koondvormi alamvormid (`sp_*`, `*_technical`, `adr`, `kv`) on eraldi read ja viitavad koondvormile veeruga `compound_form_key`. **Kontrollide arvu loendamisel** kasuta koondvorme ja TRAM kaarte, mitte kõiki ridu, muidu loed sama kontrolli mitu korda.

`has_violation` on kõigil vormitüüpidel olemas. Autoveo katkestamise vormil on see alati `false`, sest vormil ei ole tulemuse välja.

## 4. Vaadete ühendamine

Kasuta Tableau's **Relationships**-seoseid, mitte JOIN-e: ühel vormil võib olla mitu rikkumist ja JOIN korrutaks vormi ridu.

| Vaade | Seos vaatega `form_overview` |
|---|---|
| `violation_line`, `adr_infringement_record`, `adr_dangerous_good`, `administrative_procedure` | `form_type` ja `form_key` |
| `foreign_violation_result` | `form_key`, kus `form_type = 'foreign_violation'` |
| `carrier_penalty` | `form_key`, kus `form_type = 'carrier_penalty'` |
| `company_risk_score_current` | `company_reg_code` |

ERRU sõnumitel vormiga seost ei ole.

## 5. Koodid ja nimed

Koodide eestikeelsed nimed on vaates `classifier_value_current`. Seo alati kahe tunnuse järgi: `classifier_code` ja `value_code`. Kehtivuse lõppenud väärtused on alles (`is_valid = false`), et vanade vormide koodid saaksid nime.

| Väli | `classifier_code` |
|---|---|
| Riigid (`*_country_code`, `country_from`, `country_to`) | `COUNTRY` |
| `violation_line.violation_code`, `foreign_violation_result.violation_code` (nt `MSI302`) | `EU_INFRINGEMENT` |
| `violation_line`, kui `regulation` on kabotaaž | `CARGO_CABOTAGE_VIOLATION` või `PASSENGER_CABOTAGE_VIOLATION` |
| `foreign_violation_result.requested_penalty_codes` | `NCR_PENALTY_TYPE_REQUESTED` |
| `adr_infringement_record.checkpoint_code` | `ADR_CONTROL_CHECKPOINT` |
| `adr_dangerous_good.unit_code` | `ADR_QUANTITY_UNIT` |
| `adr_dangerous_good.packaging_group` | `ADR_PACKING_GROUP` |
| `erru_message.status` | `CTUD_REQUEST_STATUS`, `CGR_REQUEST_STATUS`, `RSI_REQUEST_STATUS`, `NCR_REQUEST_STATUS` |

Klassifikaatorit ei ole neil väljadel, koodid on fikseeritud rakenduses:

- `foreign_violation_result.sanction_code` ja `recommended_measure_code` (nt `KORRAS`, `HOIATUS`, `TRAHV`; `PUUDUVAD`);
- `carrier_penalty.subject_type`: `legal_person` (juriidiline isik), `transport_manager` (veokorraldusjuht), `executive` (tegevjuht);
- `carrier_penalty.proceeding_type`: `KIIR` (kiirmenetlus), `YLD` (üldmenetlus).

Maakonna ja asutuse nimi on vaates `form_overview` juba olemas (`county_name`, `inspector_organisation_name`).

### Raskusastmed

- `MSI` – kõige raskem, `VSI` – väga raske, `SI` – raske, `MI` – kerge rikkumine.
- Ohtliku veose rikkumisel on kaks eraldi hinnangut: `reg_2016_403_severity` (`MSI`/`VSI`/`SI`) ja `risk_category` (`I`/`II`/`III`). Need ei ole omavahel teisendatavad.
- `reg_2016_403_code` on täidetud ainult siis, kui vastutajate hulgas on vedaja (`C`). Tühi väärtus ei tähenda, et rikkumist ei olnud.

## 6. Isikuandmed

- Isikukoode vaadetes ei ole.
- Isikunimed on vaates `form_overview` (`driver_search_names`, `inspector_name`) ja `administrative_procedure` (`updated_by`). Kui kasutajal ei ole konto nime, võib `updated_by` olla süsteemi tunnus.
- Vabatekstid (`foreign_violation_result.sanction_notes` ja `recommended_measure_notes`, `administrative_procedure.admin_procedure_decision`) võivad sisaldada isikuandmeid.

Jäta need veerud Extractist välja, kui neid otseselt vaja ei ole. Isikustatud Extracti ära avalda laiale ringile.

## 7. Soovitused Tableau jaoks

- **Extract:** tee öine full refresh. Incremental refresh ei sobi, sest vorm muutub, aga rida jääb samaks ja vana seis jääks Extracti alles.
- **Ajavöönd:** `created_at`, `updated_at`, `sent_at` ja `calculated_at` on ajavööndiga. Määra andmeallika ajavööndiks `Europe/Tallinn`. Kuupäevaväljad (`main_date`, `control_date`) on ilma ajavööndita.
- **Õigused asutuse kaupa:** kasuta Tableau user filter'it veeru `authority` järgi. Arvesta, et see võib olla tühi.

## 8. Näited

### Kontrollid kuu ja maakonna järgi

```sql
SELECT date_trunc('month', main_date)::date          AS kuu,
       county_name                                   AS maakond,
       authority                                     AS asutus,
       count(*)                                      AS kontrolle,
       count(*) FILTER (WHERE has_violation)         AS rikkumisega
FROM tableau.form_overview
WHERE form_type IN ('compound', 'tram_control_card')
  AND is_published
GROUP BY 1, 2, 3
ORDER BY 1, 2, 3;
```

### Vormid staatuse järgi

```sql
SELECT form_type, status, count(*) AS vorme
FROM tableau.form_overview
GROUP BY 1, 2
ORDER BY 1, 2;
```

### Sagedasemad sõidu- ja puhkeaja rikkumised

```sql
SELECT v.violation_code, c.value_name AS rikkumine, v.severity_code, count(*) AS kordi
FROM tableau.violation_line v
LEFT JOIN tableau.classifier_value_current c
       ON c.classifier_code = 'EU_INFRINGEMENT' AND c.value_code = v.violation_code
WHERE v.regulation <> 'kabotaaž'
GROUP BY 1, 2, 3
ORDER BY kordi DESC
LIMIT 30;
```

### Välisriigi rikkumised saatjariigi järgi

```sql
SELECT r.reporting_country_code, c.value_name AS riik, r.severity_group, count(*) AS rikkumisi
FROM tableau.foreign_violation_result r
LEFT JOIN tableau.classifier_value_current c
       ON c.classifier_code = 'COUNTRY' AND c.value_code = r.reporting_country_code
WHERE r.is_published
GROUP BY 1, 2, 3
ORDER BY rikkumisi DESC;
```

### Taotletud karistused

```sql
SELECT p.kood, c.value_name AS karistus, count(*) AS kordi
FROM tableau.foreign_violation_result r
CROSS JOIN LATERAL unnest(string_to_array(r.requested_penalty_codes, ',')) AS p(kood)
LEFT JOIN tableau.classifier_value_current c
       ON c.classifier_code = 'NCR_PENALTY_TYPE_REQUESTED' AND c.value_code = p.kood
GROUP BY 1, 2
ORDER BY kordi DESC;
```

### Juriidilise isiku rikkumise vormid

```sql
SELECT control_year, subject_type, proceeding_type,
       count(*)                                           AS vorme,
       count(*) FILTER (WHERE has_enforcement_decision)   AS joustunud_otsusega
FROM tableau.carrier_penalty
WHERE is_published
GROUP BY 1, 2, 3
ORDER BY 1, 2, 3;
```

### Ettevõtted riskiriba järgi

```sql
SELECT risk_band_code, count(*) AS ettevotteid, round(avg(risk_score), 2) AS keskmine_skoor
FROM tableau.company_risk_score_current
GROUP BY 1
ORDER BY ettevotteid DESC;
```

### ERRU sõnumite maht

```sql
SELECT date_trunc('month', first_created_at)::date   AS kuu,
       message_type, direction,
       count(*)                                      AS sonumeid,
       count(*) FILTER (WHERE is_error)              AS vigu
FROM tableau.erru_message
GROUP BY 1, 2, 3
ORDER BY 1, 2, 3;
```

### Ohtlike kaupade kogused

Koguseid ei tohi liita üle eri ühikute (kg, l, tk). `quantity` on tühi, kui vormile sisestatud kogus ei ole arv.

```sql
SELECT g.unit_code, u.value_name AS uhik, g.has_violation,
       count(DISTINCT g.form_key) AS kontrolle,
       sum(g.quantity)            AS kogus
FROM tableau.adr_dangerous_good g
LEFT JOIN tableau.classifier_value_current u
       ON u.classifier_code = 'ADR_QUANTITY_UNIT' AND u.value_code = g.unit_code
GROUP BY 1, 2, 3
ORDER BY 1, 3;
```

### Ohtliku veose rikkumised kontrollkaardi punkti järgi

Muu rikkumise korral on `checkpoint_code` tühi.

```sql
SELECT r.checkpoint_code, p.value_name AS punkt, r.reg_2016_403_severity, count(*) AS rikkumisi
FROM tableau.adr_infringement_record r
LEFT JOIN tableau.classifier_value_current p
       ON p.classifier_code = 'ADR_CONTROL_CHECKPOINT' AND p.value_code = r.checkpoint_code
GROUP BY 1, 2, 3
ORDER BY 1, 3;
```

## 9. Mida vaadetes veel ei ole

- mootorsõiduki ja haagise tehnovormi rikked (vormi `has_violation` on olemas);
- dokumentide kontrolli, massi ja mõõtmete ning ERRU punktide read;
- Tööinspektsiooni kontrollakti rikkumiste read;
- haagiste andmed;
- ERRU vastuste sisu ja sõnumite vahelised seosed;
- vormide, riskiskoori ja sõnumite muudatuste ajalugu.

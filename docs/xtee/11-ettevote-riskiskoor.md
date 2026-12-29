# EttevoteRiskiskoor

Tagastab veoettevõtte riskiskoori (rakendusmäärus (EL) 2022/695) registrikoodi järgi või kõigi ettevõtete skoorid,
kellele on skoor arvutatud.

---

## 1. Eesmärk

PPA süsteem (Apollo) saab pärida veoettevõtte viimase LJVIS-is salvestatud riskiskoori. Päring on loetav (read-only):
skoori ei arvutata ümber, tagastatakse viimane salvestatud arvutus (`risk.company_risk_score`).

---

## 2. X-tee identiteet

| Väli | Väärtus |
|------|---------|
| Teenuse kood | `EttevoteRiskiskoor` |
| Endpoint | `POST /ljvis/xroad/provide/ettevote-riskiskoor` |
| Versioon | v1 |
| DSL fail | `DSL/Ruuter.internal/ljvis/POST/xroad/provide/ettevote-riskiskoor.yml` |
| SQL fail | `DSL/Resql/ljvis/POST/xroad/provide/ettevote-riskiskoor.sql` |

---

## 3. Request

### 3.1 Päised

| Päis | Kohustuslik | Kirjeldus |
|------|-------------|-----------|
| `X-Road-Client` | Jah | Tarbija turvaserveri identiteet |
| `Content-Type` | Jah, kui keha saadetakse | `application/json`, muidu 400 `INVALID_PARAMETER` |

### 3.2 Keha väljad

| Väli | Tüüp | Kohustuslik | Kirjeldus |
|------|------|-------------|-----------|
| `registrikood` | string | Ei | 1–20 tähte, numbrit või sidekriipsu; ümbritsevad tühikud eemaldatakse. Puudub, `null` või tühi = kõik ettevõtted |
| `riskiskoori_varv` | string | Ei | ERRU värvikood `Grey`, `Green`, `Amber` või `Red` (vt 4.2), nt `Red` = ainult punased |
| `leht` | integer | Ei | Lehe number alates 1-st; vaikimisi 1 |
| `lehe_suurus` | integer | Ei | Ettevõtteid lehel, 1–1000; vaikimisi 100 |

Kui antud on nii registrikood kui ka värv, peavad mõlemad kehtima.

Keha võib ka täielikult puududa.

### 3.3 Näited

```bash
curl -X POST https://<turvaserver>/r1/EE/GOV/70001231/ljvis2/EttevoteRiskiskoor/v1 \
  -H "Content-Type: application/json" \
  -H "X-Road-Client: <instance>/<memberClass>/<memberCode>/<subsystem>" \
  -d '{"registrikood": "12345678"}'
```

Kõik ettevõtted (esimene leht, 100 ettevõtet):

```json
{}
```

Punaste ettevõtete teine leht:

```json
{ "riskiskoori_varv": "Red", "leht": 2, "lehe_suurus": 100 }
```

---

## 4. Response

### 4.1 Struktuur

| Väli | Tüüp | Kirjeldus |
|------|------|-----------|
| `riskiskoorid.item[]` | array | Ettevõtted registrikoodi järjekorras |
| `.registrikood` | string | Registrikood |
| `.nimi` | string\|null | Ettevõtte nimi |
| `.riskiskoor` | number\|null | Riskiskoor; `null`, kui skoori pole arvutatud |
| `.riskiskoori_varv` | string | ERRU riskirühma kood, vt 4.2 |
| `.arvutuse_kuupaev` | string | Arvutuse kuupäev (`YYYY-MM-DD`, Europe/Tallinn) |
| `leht` | integer | Tagastatud lehe number |
| `lehe_suurus` | integer | Kasutatud lehe suurus |
| `kokku` | integer | Leitud ettevõtete arv kõigil lehtedel |

Kõigi andmete saamiseks küsi lehti järjest, kuni `leht * lehe_suurus >= kokku`. Viimasest lehest edasi on `item: []`.
Skoorid võivad lehtede küsimise ajal muutuda (öine ümberarvutus).

### 4.2 Värvikoodid

| `riskiskoori_varv` | Riskirühm LJVIS-is |
|--------------------|--------------------|
| `Grey` | Hall (kontrollimata) |
| `Green` | Roheline |
| `Amber` | Kollane |
| `Red` | Punane |

### 4.3 Mida vastus sisaldab

- Iga ettevõtte kohta ainult viimane arvutus.
- Filtrita päringus jäävad välja ettevõtted, kelle viimasel arvutusel skoor puudub (ka siis, kui varasemal oli).
- Registrikoodi või värviga `Grey` päringus tagastatakse ka skoorita ettevõte (`riskiskoor: null`, `Grey`).
- Värvi võrreldakse viimase arvutusega: varem punane, nüüd roheline ettevõte `Red` päringusse ei tule.
- Tundmatu registrikood: HTTP 200 ja `item: []`.

### 4.4 Näide

```json
{
  "riskiskoorid": {
    "item": [
      {
        "registrikood": "12345678",
        "nimi": "OÜ Kiirkaubaveos",
        "riskiskoor": 125.5,
        "riskiskoori_varv": "Amber",
        "arvutuse_kuupaev": "2026-06-15"
      }
    ]
  },
  "leht": 1,
  "lehe_suurus": 100,
  "kokku": 1
}
```

Vastus ei ole Ruuteri `{"response": …}` ümbrises.

---

## 5. Andmevoog

```mermaid
sequenceDiagram
    participant VS as X-tee turvaserver
    participant RI as Ruuter.internal
    participant RS as Resql
    participant DB as PostgreSQL

    VS->>RI: POST /ljvis/xroad/provide/ettevote-riskiskoor
    RI->>RI: Kontrolli X-Road-Client header
    RI->>RI: Valideeri registrikood
    RI->>RS: POST /xroad/provide/ettevote-riskiskoor
    RS->>DB: risk.company_risk_score (viimane rida ettevõtte kohta)
    DB-->>RS: Read
    RS-->>RI: JSON array
    RI->>RS: POST /xroad/log_integration (kirjete arv)
    RI-->>VS: {"riskiskoorid": {"item": [...]}, "leht", "lehe_suurus", "kokku"}
```

---

## 6. Veakoodid

| HTTP | Viga | Põhjus |
|------|------|--------|
| 400 | `INVALID_PARAMETER` | Registrikood, värvikood, `leht`, `lehe_suurus` või `Content-Type` on vigane |
| 400 | `Field type mismatch in body: …` | Välja tüüp on vale, nt `registrikood` on arv või `leht` tekst (Ruuteri tüübikontroll) |
| 403 | `FORBIDDEN` | `X-Road-Client` päis puudub või on vale formaadiga |
| 500 | `SERVER_ERROR` | Sisemine viga; SQL-i ega stack trace'i ei avaldata |

---

## 7. Turvalisus ja logimine

- Päring on read-only; isikuandmeid ei väljastata, seetõttu andmejälgija kirjet ei tehta.
- Integratsioonilogisse (`xroad.provide.ettevote-riskiskoor`) salvestatakse päringu filtrid ja lehekülg, kirjete arv, kestus,
  õnnestumine ja tarbija identiteet.

---

## 8. Testimisjuhud

Automaattestid: `DSL-tests-internal/xroad/ettevote-riskiskoor.test.yml`.

| # | Sisend | Oodatav tulemus |
|---|--------|-----------------|
| T1 | Olemasolev registrikood | HTTP 200, üks kirje |
| T2 | Tundmatu registrikood | HTTP 200, `item: []` |
| T3 | Keha puudub, `{}`, `null` või tühikud | HTTP 200, kõigi skooriga ettevõtete esimene leht |
| T4 | Vale formaat | HTTP 400 `INVALID_PARAMETER` |
| T6 | `riskiskoori_varv: Red` | HTTP 200, ainult punased |
| T7 | Viimasest lehest edasi | HTTP 200, `item: []`, `kokku` on õige |
| T5 | `X-Road-Client` puudub | HTTP 403 `FORBIDDEN` |

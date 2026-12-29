# Paigaldus ja keskkonnad (devops)

## Ülevaade

LJVIS2 koosneb kahest omavahel seotud Git-repositooriumist:

| Repo | Asukoht | Sisu |
|------|---------|------|
| **ljvis-2** (kood) | GitHub `kemit-ee/ljvis-2`, GitLab peegel | Rakenduse lähtekood, DSL-id, Liquibase migratsioonid, frontend, Dockeri tõmmiste lähtefailid ja tõmmiste koostamise CI-töövoog |
| **ljvis2-devops** | GitLab `services/ljvis2/devops` (kohalikult tavaliselt kõrvalkaustas `../ljvis2-devops/`) | Helm chart'id, keskkonnapõhised väärtused, release-manifestid, Argo CD ApplicationSet'id, SSM-i algandmete laadimise skriptid |

Keskkondade seadistust (hostinimed, andmebaasid, domeenid, saladused) **ei hoita lähtekoodi hoidlas**, vaid paigalduse hoidlas ja AWS SSM-is. Lähtekoodi hoidla `constants.ini` ja `docker-compose.yml` on mõeldud ainult kohalikuks arenduseks ja CI-ks.

Keskkonnad on `dev`, `test` ja `prelive` (nonlive Kubernetes klaster, nimeruum `ljvis2-<keskkond>`). Tootmiskeskkond ei ole selles repos veel kirjeldatud.

## Loogiline teekond koodist keskkonda

```
ljvis-2 (kood)                        ljvis2-devops                        klaster
─────────────                         ─────────────                        ───────
1. merge main-i
2. CI: test, build, scan
3. 12 Docker image'it → Harbor
   (harbor.kemitaws.ee/ljvis2/<teenus>/images:<versioon>)
4. package:charts käivitab ───────►   5. chart-package: iga chart
   devops-repo pipeline'i               pakitakse Harbori OCI-sse
   (IMAGE_VERSION = release-versioon)   (harbor.kemitaws.ee/ljvis2/charts)
6. release:pin:dev  ──────────────►   7. environments/dev/release.yaml
   (commit "release: pin dev to ...")    saab uue chart'i versiooni
                                      8. Argo CD ApplicationSet näeb
                                         muudatust ja sünkroniseerib ──►  9. ljvis2-dev nimeruum
                                                                             (config → workload)
```

Olulised punktid:

- **Versioon** on kujul `0.1.0-main.<ehituse nr>.g<commit>`. Kõik 12 komponenti saavad samal väljalaskel sama versiooni ja liiguvad koos (aatomlik release-manifest).
- **Dev** uuendub automaatselt iga `main` merge'iga (CI töö `release:pin:dev`).
- **Test ja prelive** uuenevad käsitsi: väljalaske versioon kopeeritakse failidesse `environments/test/release.yaml` ja `environments/prelive/release.yaml`. Failid on CODEOWNERS-is märgitud kui CI-le kuuluvad, aga test- ja prelive-keskkonna versioon määratakse praegu eraldi.
- **Image'i silt (tag) ei ole kunagi väärtusfailis käsitsi muudetav.** CI kirjutab selle chart'i pakkimisel.
- Argo CD sünkroniseerib `RollingSync` strateegiaga: esmalt `ljvis2-config` (saladused), seejärel kõik töökoormused (`syncStage: workload`). Automaatne `prune` ja `selfHeal` on sees — käsitsi `kubectl` muudatused kirjutatakse üle.
- **Liquibase migratsioon** jookseb Job'ina `resql-ljvis` chart'i sees (Argo wave -1), enne kui rakendused käivituvad. Eraldi liquibase chart'i ei ole.

## Devops-repo struktuur

```
ljvis2-devops/
├── applicationset-charts-nonlive.yaml   # töökoormuste ApplicationSet (dev, test, prelive)
├── applicationset-infra-nonlive.yaml    # git-otse infra (stesta-gateway)
├── charts/<komponent>/                  # Helm wrapper chart'id
│   ├── Chart.yaml                       # sõltuvus: kemitchart 0.27.1 (harbor.kemitaws.ee/charts)
│   ├── values.yaml                      # vaikeväärtused (keskkonnast sõltumatu)
│   └── templates/app.yaml               # {{ include "kemitchart.app" . }}
├── environments/<env>/
│   ├── release.yaml                     # chart'ide täpsed versioonid (CI kirjutab)
│   └── values/<komponent>.yaml          # keskkonnapõhised väärtused (SIIN muudad)
├── scripts/                             # seed-ssm.sh, constants.ini.tmpl, prepare-environment.py, valideerimine
├── .gitlab-ci.yml                       # chart'ide pakkimine + valideerimine
└── CODEOWNERS
```

Kui muudatus puudutab kõiki keskkondi, muutke faile kaustas `charts/`.
Kui muudatus puudutab ühte keskkonda, muutke faile kaustas `environments/<env>/values/`. Argo kombineerib mõlemad (chart'i vaikeväärtused + keskkonna väärtusfail).

## Helm chart'id

Iga Helmi pakett kasutab ühist paketti `kemitchart` (versioon 0.27.1). Kõik seaded asuvad võtme `app:` all. Teenused on kindlasti nimetatud `fullnameOverride`'iga, sest teised teenused (ja `constants.ini`) viitavad neile klastrisiseselt nime järgi. **Nime või porti ei tohi muuta ühes kohas ilma teises muutmata.**

| Chart | Teenus / port | Märkus |
|-------|---------------|--------|
| `ljvis2-config` | — | Ainult ExternalSecret'id (saladused SSM-ist) ja `constants.ini` Secret |
| `resql-ljvis` | `resql-ljvis:8090` | Andmebaasi ühendus ja Liquibase migratsiooni Job |
| `data-mapper` | `data-mapper:3005` | Handlebars-põhine renderdaja |
| `xtr` | `xtr:8080`, SOAP pakkumine `xtr:8081` | X-tee turvaserveri klient (mTLS); LJVIS1 SOAP-lepingu pakkumine (`/soap-in/ljvis/ljvis`), vt [XTR SOAP juhend](../xtee/09-xtr-soap.md#tootmisse-paigaldus) |
| `ruuter` | `ruuter:8080` | Avalik Ruuter (`/ljvis/...`) |
| `ruuter-internal` | `ruuter-internal:8080` | Sisemine Ruuter, X-tee pakkuja marsruut |
| `s3-proxy` | `s3-proxy:3010` | Manuste/protokollide S3 proxy |
| `frontend` | `frontend:3001` | Avalik veebiliides, HTTPRoute |
| `tim` | `tim:8085` | Autentimine (TARA) |
| `nysiis` | `nysiis:8080` | NYSIIS otsinguvõtmete teenus (ERRU) |
| `pdf-creator` | `pdf-creator:3020` | PDF-ide genereerimine |
| `cronmanager` | `cronmanager:8080` | Ajastatud tööd |
| `stesta-gateway` | `stesta-gateway:443` | sTESTA/MOVEHUB sissetulev HTTPS lüüs; **ei ole release-komponent**, paigaldatakse otse Giti hoidlast (`applicationset-infra-nonlive.yaml`) |

Märkus: paigalduse hoidla kasutab kõigi Ruuterite jaoks porti **8080** (kood-repo `docker-compose.yml` kasutab lokaalselt 8086/8089). Enne varasema paigaldusjuhendi porte kasutamist kontrollige alati paigalduse hoidla väärtust.

## Mida kus muuta

| Soovite muuta | Fail paigalduse hoidlas | Märkused |
|--------------|-------------------|----------|
| Uuele väljalaskele üle minna (test/prelive) | `environments/<env>/release.yaml` | Kõigi 12 komponendi `version` korraga |
| Domeen / hostinimi | `environments/<env>/values/frontend.yaml` (`httpRoute.hostnames`) | Peab ühtima SSM-i `LJVIS2_DOMAIN`-iga (`constants.ini` `DOMAIN`) ja TIM-i `public_base_url` ning `allowed_redirect_uris` väärtustega |
| TARA tagasisuunamise URL | `environments/<env>/values/tim.yaml` | `public_base_url`, `allowed_redirect_uris`; sama URL peab olema RIA-s TARA kliendile registreeritud |
| TARA kliendi ID | `environments/<env>/values/tim.yaml` (`envVars.TIM_TARA_CLIENT_ID`) | Saladus (`client secret`) on SSM-is |
| Andmebaasi host, nimi, kasutaja | `environments/<env>/values/resql-ljvis.yaml` (`database.*`) | Parool tuleb SSM-ist; lisaks `networkPolicy` alamvõrgud RDS-i jaoks |
| TIM-i andmebaas | `environments/<env>/values/tim.yaml` (`networkPolicy`) ja `ljvis2-config.yaml` | Host/kasutaja/parool tulevad SSM-ist (`db/tim/tim/*`) |
| X-tee instants, kliendi identiteet, turvaserveri URL | `environments/<env>/values/xtr.yaml` | Praegu kõigil kolmel `ee-test`, `GOV/70001231/ljvis2`, `https://urien.ml.ee:443` |
| XTR SOAP pakkumine (LJVIS1 leping) | `environments/<env>/values/xtr.yaml` + Service/HTTPRoute | `xtr.yaml`: `wsdl_watch_dir: /wsdl`, `dsl_path: /DSL`, `inbound.port: 8081`, `inbound.public_base_url` (turvaserverile nähtav SOAP-aadress). Port 8081 ainult turvaserverile (`xroad` Gateway), port 8080 ainult Ruuteritele. Vt [XTR SOAP juhend](../xtee/09-xtr-soap.md#tootmisse-paigaldus) |
| X-tee pakkuja avalik hostinimi | `environments/<env>/values/ruuter-internal.yaml` | `ljvis2<env>.xtpnl.kemitaws.ee`, ainult prefiksi `/ljvis/xroad/provide/` jaoks |
| Lubatud väljaminevad URL-id (ERRU, X-tee SS) | `environments/<env>/values/ruuter.yaml` (`app.outbound.additionalAllowedUrls`) | Ruuter blokeerib kõik, mida siin ega `allowed_urls` nimekirjas pole |
| Uus sisemine URL Ruuterile | `charts/ruuter/values.yaml` ja/või `charts/ruuter-internal/values.yaml` (`allowed_urls`) | Kontrollib `scripts/check-ruuter-outbound.py` |
| Teenuse ressursid, replikaarv | `charts/<komponent>/values.yaml` (või keskkonnafailis ülekirjutusena) | |
| S3 piirangud (suurus, MIME) | `environments/<env>/values/s3-proxy.yaml` | Bucket ja võtmed tulevad SSM-ist (`s3/data/ljvis2.<env>.sa`) |
| `constants.ini` väärtus | SSM `/ljvis2/<env>/constants.ini` (läbi `scripts/seed-ssm.sh`) | Vt allpool; **ei ole** Git-i väärtusfail |
| Saladus (token, parool, võti) | SSM, mitte Git | Vt SSM-i tabelit; pärast muutmist taaskäivitage sõltuv pod |
| ExternalSecret'i kaardistus | `environments/<env>/values/ljvis2-config.yaml` | Uus SSM-i võti → uus kirje `externalSecrets` all |

## Keskkonnad korraga

| | dev | test | prelive |
|---|-----|------|---------|
| Nimeruum | `ljvis2-dev` | `ljvis2-test` | `ljvis2-prelive` |
| AWS konto | 900977801442 | 745059801587 | 805516212985 |
| Avalik hostinimi | `dev.liiklusvalve.ee` | `demo.liiklusvalve.ee` | `prelive.liiklusvalve.ee` |
| X-tee pakkuja host | `ljvis2dev.xtpnl.kemitaws.ee` | `ljvis2test.xtpnl.kemitaws.ee` | `ljvis2prelive.xtpnl.kemitaws.ee` |
| SSM-i prefiks | `/ljvis2/dev` | `/ljvis2/test` | `/ljvis2/prelive` |
| ClusterSecretStore | `ljvis2-dev-ssm` | `ljvis2-test-ssm` | `ljvis2-prelive-ssm` |

Test keskkonna domeen on `demo.liiklusvalve.ee`, mitte `test.liiklusvalve.ee` (viimane teenindab veel vana süsteemi). `prelive.liiklusvalve.ee` on asutusesiseses DNS-is, mitte Route53-s — CNAME kirje `kubernetes-nonlive.kemitaws.ee` suunas lisatakse käsitsi.

## `constants.ini` muutujad

Fail renderdatakse mallist `scripts/constants.ini.tmpl`, kirjutatakse **ühe SecureString-parameetrina** `/ljvis2/<env>/constants.ini`, `ljvis2-config` teeb sellest Kubernetes Secret'i `ljvis2-constants` ja `ruuter` ning `ruuter-internal` monteerivad selle failina `/app/constants.ini`. Muutus jõuab podidesse, kui ExternalSecret on sünkroniseerinud (kuni 1 h); Ruuter loeb konstandid käivitumisel, seega vajadusel tee `ruuter` ja `ruuter-internal` Deploymentile rollout restart.

### Mallis olevad muutujad

| Muutuja | Väärtus / allikas | Kommentaar |
|---------|-------------------|------------|
| `LJVIS_RESQL` | `http://resql-ljvis:8090/ljvis` | Fikseeritud |
| `LJVIS_XTR` | `http://xtr:8080` | Fikseeritud |
| `LJVIS_RUUTER` | `http://ruuter:8080/ljvis` | Fikseeritud |
| `LJVIS_RUUTER_INTERNAL` | `http://ruuter-internal:8080/ljvis` | Fikseeritud |
| `LJVIS_DMAPPER` | `http://data-mapper:3005` | Fikseeritud |
| `LJVIS_DMAPPER_HBS` | `http://data-mapper:3005/ljvis` | Ilma vana `/hbs/` osata |
| `LJVIS_TIM` | `http://tim:8085` | Fikseeritud |
| `LJVIS_PDF_CREATOR` | `http://pdf-creator:3020` | Fikseeritud |
| `PDF_CREATOR_API_KEY` | seed-ssm.env | Bearer-võti pdf-creator'ile; **peab ühtima** SSM-i `services/pdf-creator-api-key` väärtusega |
| `LJVIS_PROJECT_LAYER` | `ljvis` | Fikseeritud |
| `S3_PROXY` | `http://s3-proxy:3010` | Fikseeritud |
| `S3_PROXY_API_KEY` | seed-ssm.env | Bearer-võti s3-proxy'le; **peab ühtima** SSM-i `services/s3-proxy-api-key` väärtusega |
| `NYSIIS_ENDPOINT`, `NYSIIS_API_KEY` | `http://nysiis:8080/nysiis`; võti seed-ssm.env | Bearer-võti nysiis'ele; **peab ühtima** SSM-i `services/nysiis-api-key` väärtusega |
| `DOMAIN` | `LJVIS2_DOMAIN` | Keskkonna avalik hostinimi |
| `AR_USERNAME`, `AR_PASSWORD` | seed-ssm.env | Äriregistri teenuse andmed (saladus) |
| `ERRU_XML_ADAPTER` | constants.ini | Sisemine adapter: `http://erru-xml-adapter:8080` |
| `HUB_RSI_REQUEST_URL`, `HUB_CGR_REQUEST_URL`, `HUB_CTUD_REQUEST_URL`, `HUB_NCR_REQUEST_URL`, `HUB_NU_REQUEST_URL` | adapteri Helm envVars | MOVEHUB `.../erru/http/request/...` (kinnitatud keskkonna otspunktid); loeb ainult XML-adapter. Puuduv URL keelab selle tüübi saatmise (503). Meie NCR vastus läheb olemasolevale `HUB_RESPONSE_URL`-ile |
| `PK_NOTIFICATIONS_ENDPOINT` | seed-ssm.env | `http://xtr:8080/postkast/notifications` (XTR REST passthrough) |
| `TIM_ADMIN_TOKEN` | seed-ssm.env | **Peab ühtima** SSM-i `tim/admin-token` väärtusega |

ERRU lõpp-punktide väärtused on keskkonnapõhised: acceptance kasutab `webgate.acceptance.ec.testa.eu`, live kasutab eraldi kinnitatud hosti. Kui lisate uue väljamineva päringu URL-i, lisage see ka `ruuter.yaml` väärtusfailis `additionalAllowedUrls` alla.

### Muutujad, mida DSL kasutab, kuid devops-mall ei sisalda

Lähtekoodi hoidla DSL-id viitavad järgmistele muutujatele, mida `scripts/constants.ini.tmpl` (seisuga paigalduse hoidla `main`, 2026-09-28) **ei sisalda**. Kui muutuja puudub, ei käivitu vastav funktsioon korrektselt keskkonnas. Lisada tuleb need nii mallile kui `seed-ssm.sh`-le (envsubst'i nimekiri) ja `seed-ssm.env.example`-le:

| Muutuja | Milleks | Soovituslik väärtus |
|---------|---------|---------------------|
| `PK_SENDING_OPERATIONS_ENDPOINT` | Postkasti saatmisstaatuse kontroll (`check-status`, `notification-status-sync` cron) | `http://xtr:8080/postkast/sending-operations` |
| `LJVIS_RESQL_ARHIIV` | Kustutatud vormide arhiiv (ADR-010) | `http://resql-ljvis:8090/arhiiv` (kui arhiiv on samas resql-is) |
| `NYSIIS_ENDPOINT` | ERRU NYSIIS otsinguvõtmed | `http://nysiis:8080/nysiis` |
| `INTERNAL_COMMUNICATION_KEY` | Jagatud teenusetoken päises `x-internal-service-token`: kõik kutsed `ruuter-internal`-ile (ruuter, CronManager, `erru-xml-adapter`) ja `ruuter-internal` → `ruuter` (WS-broadcast). `ruuter-internal` annab ilma selleta 403 (välja arvatud X-tee `xroad/provide/*`, `xroad/v2/*`). Sama väärtus peab olema ka `erru-xml-adapter` ja `cronmanager` env-muutujas `INTERNAL_COMMUNICATION_KEY` | Juhuslik, `openssl rand -hex 32`; **saladus** |
| `RESQL_INTER_SERVICE_TOKEN` | Resqli (0.4+) sisemine Bearer-värav: kõik Ruuteri DSL-ide Resql-kutsed (`LJVIS_RESQL`, `LJVIS_RESQL_ARHIIV`) saadavad `Authorization: Bearer <väärtus>`. **Sama väärtus peab olema** ka `resql-ljvis` konteineri env-muutujas `RESQL_INTER_SERVICE_TOKEN` (`resql-ljvis-secret`) ja chart'i `resql.yaml`-is peab olema `security.inter_service_token_env: RESQL_INTER_SERVICE_TOKEN`. Puuduv env → Resql ei käivitu; vale token → 401. `/health` ja `/healthz` tokenit ei nõua. Eraldi saladus `INTERNAL_COMMUNICATION_KEY`-st | Juhuslik, `openssl rand -hex 32`; **saladus** |
| `ERRU_MTR_ENDPOINT`, `ERRU_CGR_MTR_ENDPOINT`, `ERRU_RSI_LIIKLUSREGISTER_ENDPOINT` | Sissetulevate ERRU päringute vastamine (MTR, Liiklusregister) | Kõigis keskkondades (dev, test, prelive, live) päris MTR XTR-i kaudu: `ERRU_MTR_ENDPOINT=http://ruuter-internal:8080/ljvis/erru/ctud/lookup-mtr`, `ERRU_CGR_MTR_ENDPOINT=http://ruuter-internal:8080/ljvis/erru/cgr/lookup-mtr` (väärtused kirjutab devops repo `ljvis2-config.yaml`). Lokaalses compose'is ja CI-s mock. `ERRU_RSI_LIIKLUSREGISTER_ENDPOINT` jääb mockiks |
| `ERRU_NCR_ORIGINATING_AUTHORITY` | NCR automaatse saatmise asutuse nimi | `Politsei- ja Piirivalveamet` |

**Resql 0.5.1 ja `RESQL_INTER_SERVICE_TOKEN` väljalaskejärjekord.** Resql 0.5.1 ei käivitu mitte-loopback bind'iga ilma Bearer-väravata ja Resql 0.3 lükkab `security`-võtme tagasi, seega:

1. Kirjuta token SSM-i (`services/resql-inter-service-token`, `openssl rand -hex 32`, eraldi väärtus, mitte `INTERNAL_COMMUNICATION_KEY`) ja `constants.ini`-sse; oota ExternalSecret'ide `SecretSynced`.
2. Tee `ruuter` ja `ruuter-internal` rollout restart. Vana Resql 0.3 ignoreerib lisapäist, seega siin katkestust pole.
3. Vaheta Resql 0.5.1 image ja chart'i `resql-ljvis` lüliti `interServiceTokenGate: true` **samas väljalaskes**. Ainult image (lipp `false`) annab boot-vea, ainult lipp (vana image) tagasilükatud konfi.
4. Kontrolli: `kubectl -n ljvis2-<env> get pods -l app=resql-ljvis` Running ning mõni Ruuteri päring (nt klassifikaatorite nimekiri) vastab 200.

Märkus: Resqli `logging.level` on `info,resql=debug`; kinnita enne prelive'i/toodangut, et debug-tase ei logi `Authorization` päist.

**ERRU registrite mock demo- ja testkeskkonnas.** Ruuteri image sisaldab ERRU registrite mock-teenuseid. Nende kutsumiseks on vaja päist `x-internal-service-token`. Avalik ja sisemine Ruuter peavad kasutama sama `INTERNAL_COMMUNICATION_KEY` väärtust. Sisemine Ruuter lisab võtme ainult järgmistele täpsetele aadressidele:

- `ERRU_MTR_ENDPOINT=http://ruuter:8080/ljvis/v1/erru/mock/mtr/check-community-licence`
- `ERRU_CGR_MTR_ENDPOINT=http://ruuter:8080/ljvis/v1/erru/mock/mtr/check-transport-manager-good-repute`
- `ERRU_RSI_LIIKLUSREGISTER_ENDPOINT=http://ruuter:8080/ljvis/v1/erru/mock/xtee/liiklusregister-paring2`

Toodangus määra registrite endpoint'id XTR-i kaudu. Paranduse paigaldamisel uuenda nii avaliku kui ka sisemise Ruuteri image. Kontrolli CTUD päringut `businessCaseId=CTUD_03`: mock peab tagastama HTTP 200 ja `statusCode=NotFound`. Puuduva või vale teenusetokeniga peab mock tagastama HTTP 403.

**CronManageri tööde kontroll paigaldamisel.** Puuduv `INTERNAL_COMMUNICATION_KEY` cronmanager-podis ei takista CronManageri käivitumist: iga tööfail, mille `headerEnvs` viitab seadmata muutujale, jäetakse vahele ja pod käivitub 0 tööga. Seepärast peab pod olema `Ready` alles siis, kui töid on registreeritud. Kasutage `readinessProbe`-s (docker-compose'is on sama käsk healthcheck'ina):

```bash
curl -sf http://localhost:8080/health >/dev/null && \
curl -sf -H "Authorization: Bearer $CRONMANAGER_ADMIN_TOKEN" http://localhost:8080/jobs | grep -q '"name"'
```

Samuti on mallis muutujaid, mida lähtekoodi hoidla DSL otseselt ei kasuta (`AR_USERNAME`, `AR_PASSWORD`, `DOMAIN`, `XROAD_INSTANCE`, `XROAD_SECURITY_SERVER`, `LJVIS_DMAPPER`) — see kirjeldab eespool viidatud devops-malli seisu. `XROAD_INSTANCE` ja `XROAD_SECURITY_SERVER` on lähtekoodi hoidla `constants.ini` failist eemaldatud: X-tee instants ja turvaserver seadistatakse XTR-i konfiguratsioonis (`xroad_instance`, `security_server`), mitte Ruuteri konstantidena. Devops-mallist võib need kaks kasutamata muutujat samuti eemaldada.

Kontrolli iga keskkonna puhul, et töötavas `ruuter-internal` podis oleks `/app/constants.ini` kõik muutujad, mida DSL vajab:

```bash
# koodirepos: kõik DSL-is kasutatud konstandid
grep -rhoE "\[#[A-Z0-9_]+\]" DSL | tr -d '[#]' | sort -u
# klastris: monteeritud fail (ainult nimed)
kubectl -n ljvis2-<env> exec deploy/ruuter-internal -- sh -c "cut -d= -f1 /app/constants.ini | grep -E '^[A-Z]' | sort -u"
```

## SSM-i parameetrid (`/ljvis2/<env>/...`)

SSM asub **andmekontos** (mitte klastri kontos); klastri External Secrets Operator loeb seda cross-account rolli kaudu (`kemit-ljvis2-<env>-eso-ssm-read`).

| Parameeter | Kirjutaja | Kuhu läheb |
|------------|-----------|------------|
| `db/main/ljvis2/{host,database,username,password}` | rds OpenTofu moodul | `resql-ljvis` (parool), Liquibase |
| `db/tim/tim/{host,database,username,password}` | rds-tim moodul | TIM |
| `s3/data/ljvis2.<env>.sa` | konto provisioning | `s3-proxy` |
| `tim/tara-client-secret` | kopeeritud (jagatud nonlive TARA klient) | TIM |
| `tim/jwt-private-key` | `seed-ssm.sh` | TIM (PEM-fail) |
| `tim/admin-token` | `seed-ssm.sh` | TIM; sama väärtus on `constants.ini`-s |
| `tim/session-encryption-key` | `seed-ssm.sh` | TIM; täpselt 64 hex-märki; vahetamine logib kõik välja |
| `audit/salt` | `seed-ssm.sh` | Liquibase auditiahela räsid. **Püsiv — ärge vahetage seda** (kõik varasemad isikukoodi räsid muutuvad võrreldamatuks) |
| `cronmanager/admin-token` | `seed-ssm.sh` | CronManager admin API |
| `services/nysiis-api-key`, `services/s3-proxy-api-key`, `services/pdf-creator-api-key` | `seed-ssm.sh` | Vastav teenus (ExternalSecret `nysiis-secret`, `s3-proxy-secret`, `pdf-creator-secret`); sama väärtus on `constants.ini`-s |
| `xtr/keystore`, `xtr/keystore-password`, `xtr/server-ca` | kopeeritud (jagatud X-tee klient) | XTR mTLS. `xtr/server-ca` → `xtr.yaml` `security_server.trust_ca_path`: **täpselt üks sertifikaat** (turvaserveri oma või selle CA); XTR loeb ainult esimese, bundle'iga TLS ebaõnnestub |
| `stesta-gateway/tls.{crt,key}` | `seed-ssm.sh` | sTESTA lüüs |
| `constants.ini` | `seed-ssm.sh` | `ljvis2-constants` Secret |

Skriptide kasutus (paigalduse hoidlas, `scripts/`):

```bash
cp scripts/seed-ssm.env.example scripts/seed-ssm.env   # täida väärtused; fail on .gitignore'is
./scripts/seed-ssm.sh --dry-run                        # näitab, mis kirjutataks
./scripts/seed-ssm.sh                                  # kirjutab SSM-i
./scripts/seed-ssm.sh --verify                         # loendab olemasolevad parameetrid
```

`seed-ssm.sh` kontrollib enne kirjutamist AWS konto numbrit. **Jagatud parameetreid kopeerige ainult `copy-ssm-params.py` abil** (`./copy-ssm-params.py dev test`), mitte shell'i silmusega: AWS CLI `--output text` lisab lõppu reavahetuse, mis rikub PKCS12 keystore'i ja paroolid vaikselt.

## Siseteenuste API-võtmed (nysiis, s3-proxy, pdf-creator)

Kolm siseteenust nõuavad päringus `Authorization: Bearer <võti>`. Võtit saadab Ruuter (ja `ruuter-internal`) `constants.ini` väärtusest; teenus loeb sama võtme oma keskkonnamuutujast.

| Teenus | Muutuja (teenuses ja `constants.ini`-s) | SSM-parameeter | ExternalSecret |
|--------|-----------------------------------------|----------------|----------------|
| `nysiis` | `NYSIIS_API_KEY` | `services/nysiis-api-key` | `nysiis-secret` |
| `s3-proxy` | `S3_PROXY_API_KEY` | `services/s3-proxy-api-key` | `s3-proxy-secret` (lisaks S3 võtmetele) |
| `pdf-creator` | `PDF_CREATOR_API_KEY` | `services/pdf-creator-api-key` | `pdf-creator-secret` |

- Iga teenuse jaoks eraldi juhuslik väärtus: `openssl rand -hex 32`. Lisa need `scripts/seed-ssm.env` faili (`NYSIIS_API_KEY`, `S3_PROXY_API_KEY`, `PDF_CREATOR_API_KEY`); `seed-ssm.sh` kirjutab iga väärtuse nii SSM-i parameetrisse kui `constants.ini`-sse, seega kaks koopiat ei lähe lahku.
- `/health` jääb autentimata (probe'id). Teenus ei käivitu ilma võtmeta (fail-closed): nysiis ja s3-proxy väljuvad veaga, pdf-creator vastab kõigile muudele päringutele kui `/health` koodiga 503 (kohalikuks arenduseks `PDF_CREATOR_ALLOW_NO_AUTH=1`).
- Võtmeta või vale võtmega päring annab **401 `unauthorized`**. Ruuteri logis näeb seda kui `nysiis_unavailable`, ebaõnnestunud PDF-i/manuse toiming või ERRU NYSIIS-viga.

**Väljalaskejärjekord** (muidu on lühiajaline 401 voog):

1. Kirjuta võtmed SSM-i: `./scripts/seed-ssm.sh --dry-run`, siis päris käivitus, siis `--verify` (peab näitama `services/` all kolme parameetrit ja uut `constants.ini`-t).
2. Merge'i devops-repo muudatus (ExternalSecret'id + chart'ide `envVarsSecret`) ja oota ExternalSecret'ide sünkroniseerimist (`kubectl -n ljvis2-<env> get externalsecret`; kõik `SecretSynced`).
3. Tee `ruuter` ja `ruuter-internal` Deploymentile rollout restart, et uus `constants.ini` laeks.
4. Lase välja koodirepo uus väljalase (teenuste image'id, mis võtit kontrollivad).

Kontroll pärast väljalaset (võtmeta päring peab andma 401, õige võtmega 200):

```bash
kubectl -n ljvis2-<env> exec deploy/ruuter -- sh -c 'wget -S -qO- --post-data="{\"name\":\"Mart\"}" http://nysiis:8080/nysiis 2>&1 | head -1'
kubectl -n ljvis2-<env> get secret nysiis-secret pdf-creator-secret s3-proxy-secret
```

**Võtme vahetamine:** kirjuta uus väärtus seed-ssm.env-i ja käivita `seed-ssm.sh` uuesti, oota ExternalSecret'i sünkroniseerimist, tee `ruuter` ja `ruuter-internal` restart. Teenuse pod taaskäivitub automaatselt (Reloader). Vahepeal tulevad lühiajalised 401-d.

## Uue keskkonna lisamine

1. **Infra (väljaspool seda repot):** `iam`, `rds`, `rds-tim`, `s3` moodulid (terragrunt/OpenTofu) uues AWS kontos; `ClusterSecretStore ljvis2-<env>-ssm` repos `kubernetes-eks`.
2. **SSM:** `./scripts/prepare-environment.py <env>` — kopeerib jagatud väärtused, genereerib ülejäänud (v.a. andmebaasi ja S3 parameetrid), kontrollib võrdlust võrdluskeskkonnaga. `--verify-only` ainult kontrollib.
3. **Devops-väärtused:** kopeerige `environments/test/` kaust uue keskkonna nimega ja muutke hostinimed, `ljvis2-config.yaml` (`env`, store'i nimi, `ssmPrefix`, S3 võtmed), `resql-ljvis.yaml` (host) ja `tim.yaml` (`public_base_url`, redirect, AWS alamvõrgud), `ruuter-internal.yaml` (X-tee pakkuja host).
4. **Release:** lisage `environments/<env>/release.yaml` (versioon sama, mis testil).
5. **Argo:** lisage `release.yaml` rada `applicationset-charts-nonlive.yaml` generaatorisse.
6. **DNS:** CNAME `<hostinimi>` → `kubernetes-nonlive.kemitaws.ee` (käsitsi, kui domeen ei ole Route53-s).
7. **TARA:** registreerige uue keskkonna `https://<hostinimi>/auth/callback` **või** `https://<hostinimi>/auth/tara-callback` RIA-s TARA kliendile (sõltuvalt keskkonnast). Lisage mõlemad TIM-i `allowed_redirect_uris` loendisse ja seadke frontend-konteineri keskkonnamuutuja `TARA_CALLBACK_PATH` TARA-s registreeritud teele (vaikimisi `/auth/callback`). Frontend võtab `redirect_uri` sellest; mõlemad teed töötavad alati.
8. Lubage paigaldus, oodake Liquibase Job'i, seejärel looge esimene superadmin (peatükk „Esimese superadmini loomine“).

## Valideerimine

Devops-repo pipeline kontrollib iga muudatust (`validate`-etapp):

| Töö | Mida kontrollib |
|-----|-----------------|
| `validate:ljvis2-config` | `ljvis2-config` chart renderdub ja sisaldab `constants.ini` Secret'i |
| `validate:httproutes` | `frontend` (web) ja `ruuter-internal` (xroad) HTTPRoute lepingud |
| `validate:ruuter-outbound` | Ruuteri `allowed_urls` sisaldavad kõik nõutud sisemised URL-id; `helm lint` |
| `validate:cronmanager`, `validate:stesta-gateway` | Chart'id renderduvad |

Kohalikult: `helm dependency build charts/<komponent>` ja `helm template` koos `--values environments/<env>/values/<komponent>.yaml`.

## Teadaolevad lüngad (kontrollige enne test- või prelive-keskkonna väljalaset)

- **`APP_ENV`:** `charts/cronmanager/values.yaml` ja `charts/data-mapper/values.yaml` sisaldavad `APP_ENV: dev` kõigile keskkondadele. Test ja prelive vajavad keskkonnapõhist ülekirjutust (`environments/<env>/values/cronmanager.yaml`, `data-mapper.yaml`) — praegu neid faile ei ole.
- **Puuduvad `constants.ini` muutujad:** vt eespool (`PK_SENDING_OPERATIONS_ENDPOINT` jt). Eriti kriitilised on Postkasti staatuse kontrolli, arhiivi ja WS-teavituste jaoks.
- **Release-pin test/prelive:** praegu ei uuene automaatselt; versioonid kirjutatakse käsitsi.
- **CronManageril ja DataMapperil** ei ole keskkonnapõhiseid väärtusfaile. Kõik seaded tulevad Helmi paketi vaikeväärtustest.

### RSI XML-saatmise paigaldamine

Peata RSI saatmine väljalaske ajaks. Vana saatmisvoog ei tohi töötada uue Resql üleminekuloogikaga.

1. Rakenda migratsioon `20261021182827-rsi-outbound-xml` enne uut saatmisvoogu.
2. Paigalda uus XML-adapter. Määra `HUB_RSI_REQUEST_URL` kinnitatud keskkonna otspunktile.
3. Luba NetworkPolicy abil Ruuterist adapteri port 8080. Luba adapterist Hubi port 443.
4. Lisa Ruuteri URL-allowlisti adapteri `/internal/rsi/validate` ja `/internal/rsi/send`.
5. Lisa SSM-i `constants.ini` faili `ERRU_XML_ADAPTER=http://erru-xml-adapter:8080`.
6. Paigalda uus Ruuteri DSL ja frontend. Frontend näitab olekuid `sending` ja `send_unknown`.
7. Kontrolli sünteetilise teatega XML-i, Hubi 202 vastust ja hilisemat RSI vastust.

Ära saada varem saadetuks märgitud teateid automaatselt uuesti. Kontrolli nende tulemust Hubist.
Oleku `sending` või `send_unknown` korral kontrolli tabelit `erru.xml_rsi_dispatch`. Tabel sisaldab
tegelikku XML-i ja Hubi HTTP-staatust. Ära kustuta kirjet kordussaatmise võimaldamiseks.
Migratsiooni tagasipööre peatub, kui uus olek või transpordiajalugu on juba kasutusel.

### CGR ja CTUD XML-saatmise paigaldamine

Väljaminev CGR (mainepäring) ja CTUD (tegevusloa kontroll) saadetakse XML-ina sama adapteri kaudu nagu RSI. Hub vastab
HTTP 202-ga ja riikide vastused tulevad hiljem. Peata CGR ja CTUD saatmine väljalaske ajaks. Vana JSON-voog ei tohi töötada
uue Resql üleminekuloogikaga.

1. Rakenda migratsioon `20261222100000-cgr-ctud-outbound-xml` enne uusi saatmisvooge.
2. Määra adapteri keskkonnamuutujad `HUB_CGR_REQUEST_URL` ja `HUB_CTUD_REQUEST_URL` kinnitatud keskkonna otspunktidele.
3. Luba Ruuteri URL-allowlistis adapteri `/internal/cgr/validate`, `/internal/cgr/send`, `/internal/ctud/validate` ja `/internal/ctud/send`
   (samal moel nagu RSI-l; `ERRU_XML_ADAPTER` peab `constants.ini` failis olema).
4. Eemalda SSM-i `constants.ini` failist `ERRU_CGR_ENDPOINT` ja `ERRU_CTUD_ENDPOINT`, neid enam ei kasutata.
5. Paigalda uus Ruuteri ja Ruuter.internal DSL (uued `cgr/inbound-response` ja `ctud/inbound-response`) ning frontend.
   Frontend näitab olekuid `sending`, `send_unknown` ja CGR-il `responded`.
6. Kontrolli sünteetilise päringuga XML-i, Hubi 202 vastust ja riigi hilisemat vastust.

Olekus `sending` või `send_unknown` olevat päringut ei saada automaatselt uuesti. Kontrolli tabelit `erru.xml_outbound_dispatch`,
see sisaldab tegelikku XML-i ja Hubi HTTP-staatust, ning vajadusel Hubi poolt. Ära kustuta kirjet kordussaatmise võimaldamiseks.
Migratsiooni tagasipööre peatub, kui uued olekud või transpordiajalugu on juba kasutusel.

### NCR ja NU XML-saatmise paigaldamine

Väljaminev NCR (päring ja vastus) ja NU saadetakse XML-ina sama adapteri kaudu nagu RSI, CGR ja CTUD. Hub vastab HTTP 202-ga ja kinnitused ning vastused tulevad hiljem. Peata NCR, NCR vastuse ja NU saatmine ning ööpäevane NCR automaatsaatmine (CronManager `erru-ncr-autodispatch`) väljalaske ajaks. Vana JSON-voog ei tohi töötada uue Resql üleminekuloogikaga.

CronManageri tööd `erru-cgr-no-response` ja `erru-ctud-no-response` märgivad iga 5 minuti järel veaseisu väljaminevad CGR ja CTUD päringud, millele pole 60 minuti jooksul vastatud. Ooteaega saab muuta failides `DSL/CronManager/erru-{cgr,ctud}-no-response.yaml` (`timeoutMinutes`). Esimesel käivitusel märgitakse ka kõik vanad vastuseta päringud.

1. Rakenda migratsioon `20261223100000-ncr-nu-outbound-xml` (eeldab CGR/CTUD migratsiooni `20261222100000`).
2. Määra adapteri keskkonnamuutujad `HUB_NCR_REQUEST_URL` ja `HUB_NU_REQUEST_URL` kinnitatud keskkonna otspunktidele. NCR vastuse saadab adapter `HUB_RESPONSE_URL`-ile.
3. Luba Ruuteri ja Ruuter.internal URL-allowlistis adapteri `/internal/ncr/{validate,send}`, `/internal/ncr-response/{validate,send}` ja `/internal/nu/{validate,send}`. NCR automaatsaatmine käib `ruuter-internal`-ist, seega vajab ka see allowlist adapteri URL-e ja `ERRU_XML_ADAPTER` konstanti.
4. Eemalda SSM-i `constants.ini` failist `ERRU_NCR_ENDPOINT`, `ERRU_NU_ENDPOINT`, `ERRU_NCR_RESPONSE_ENDPOINT` ja `ERRU_RSI_ENDPOINT`, neid enam ei kasutata. Ruuter.internal enam otse Hubisse ei lähe.
5. Paigalda uus Ruuteri ja Ruuter.internal DSL (uued `nu/inbound-ack` ja `ncr/inbound-ack`) ning frontend. Frontend näitab olekuid `sending` ja `send_unknown`.
6. Kontrolli sünteetilise teatega XML-i, Hubi 202 vastust, NCRN_Ack-i ja NU kinnitust.

Olekus `sending` või `send_unknown` olevat NCR-i, NCR vastust ega NU-d ei saada automaatselt uuesti. Kontrolli tabelit `erru.xml_outbound_dispatch` (`message_type` NCR, NCR_RESPONSE, NU) ja Hubi poolt. Migratsiooni tagasipööre peatub, kui uued olekud või transpordiajalugu on kasutusel.

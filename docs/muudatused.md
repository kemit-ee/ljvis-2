# Muudatuste logi

Ülevaade LJVIS2 kasutajale nähtavatest muudatustest, uusim üleval.

## 2026-12-30

### Tableau: rohkem andmeid ja uus juhend

- Tableau näeb nüüd ka sõidu- ja puhkeaja ning kabotaaži rikkumisi, ohtliku veose vormi rikkumisi ja kaupu, juriidilise isiku rikkumise vorme, ettevõtete riskiskoore ja ERRU sõnumeid. Välisriigi rikkumise juures on näha ka taotletud karistused.
- Vormide koondvaates on Tööinspektsiooni kontrollakti asutus nüüd „TI“ ja välisriigi rikkumise kontrollkaardil koostaja asutus; hea maine vormil jääb asutus tühjaks. Seni oli neil kõigil „PPA“. Asutuse järgi tehtud Tableau aruanded tuleb üle vaadata.
- Juhi nimede veerus ei ole enam välisriigi isikukoodide osi.
- Tableau juhend on ümber kirjutatud ja selle SQL-näited töötavad Tableau kasutaja õigustega.

## 2026-12-29

### Kontrollitulemuse teated NCR: uued filtrid

- NCR-teadete loendit saab filtreerida kontrolli tulemuse („Rikkumisega“ või „Korras“) ja veoettevõtja nime järgi. Nimest piisab algusest või mõnest muust osast, suur- ja väiketähed ei loe.

### Kinnitatud ja avalikustatud vormide muutmine

- Välisriigi rikkumise kontrollkaarti saab pärast kinnitamist ja avalikustamist muuta iga kasutaja, kellel on õigus `foreign_violation_form.write`. Varem sai seda teha ainult administraator. Samad kasutajad näevad nüüd kinnitatud kaardil ka nuppu „Avalikusta“.
- Hea maine vormi ja Tööinspektsiooni kontrollakti saab pärast avalikustamist muuta ainult õigusega `control_form.edit_locked`, samamoodi nagu pärast kinnitamist.

### Välisriigi rikkumise kontrollkaart: tegevusloa number MTR-ist

- Kui kaardil on Eesti vedaja registrikood ja sõiduki registreerimisnumber, otsitakse tegevusloa ärakirja number ise majandustegevuse registrist (MTR). Nupp „Otsi“ kordab päringut; seni see midagi ei otsinud.
- Numbri välja all on kõrvuti näha NCR-teate ja MTR-i number. Kui need erinevad, on väljade kohal hoiatus.
- Tühi number täidetakse MTR-i järgi. Teatest tulnud või käsitsi sisestatud numbrit üle ei kirjutata, MTR-i numbri saab võtta kasutusele ühe klõpsuga.

### NCR-teade: välisriigi rikkumise kontrollkaart avaneb ka uues aknas

- Saabunud NCR-teatel on kontrollkaardi loomise ja avamise nupu kõrval väike ikooninupp, mis avab kaardi uues aknas. Teade jääb lahti, nii et andmeid saab kõrvuti võrrelda.

### Oma asutuse vormid on töölaual jälle näha

- Töölaua vaates „Minu asutuse“ on nüüd näha kõik oma asutuse pooleliolevad koondvormid, välisriigi rikkumise vormid ja TRAM kontrollkaardid. Seni jäid need välja, sest vormi asutust võrreldi vale tunnusega.
- Koondvormile märgitud kontrolli läbiviija saab jälle muuta kinnitatud sõiduki ja haagise tehnokontrolli, veo katkestamise ja ADR-vormi ka siis, kui vormi koostas teine ametnik. Sama nimega ametnik teisest asutusest seda teha ei saa.

### Salvestamise viga on nüüd välja juures näha

- Kui süsteem lükkab vormi salvestamise või kinnitamise tagasi, näidatakse põhjust vigase välja juures. Seni jäi selline viga kõigil kontrollvormidel kuvamata.

### Uus vorm: juriidilise isiku rikkumise vorm

- PPA saab uuel vormil kirja panna juriidilise isiku, veokorraldusjuhi või tegevjuhi karistamise veondusreeglite rikkumise eest. Ühel vormil on üks karistatav.
- Vormi saab täita iseseisvalt või koondkontrollkaardi numbri järgi: vedaja, sõiduk, kontrolli kuupäev ning juhi ja meeskonnaliikme sõidu- ja puhkeaja rikkumised täidetakse ette.
- Vormil on oma õigused (`carrier_penalty_form.read`, `carrier_penalty_form.write`) ja uus kasutajagrupp „PPA vedaja menetleja“. Teised ametnikud vormi ei näe. Grupi liikmed lisab haldur.
- Veokorraldusjuhi ja tegevjuhi jõustunud otsus tuleb e-toimikust automaatselt. Juriidilise isiku otsuse sisestab karistusregistri õigusega kasutaja käsitsi.
- Vorm on otsingus, eksporditavas failis, töölaual, väljatrükina ja arhiveerimises. Ettevõtte riskiskoori see ei mõjuta.
- Arhiveerimisel eemaldatakse nüüd ka tööinspektsiooni kontrollakti karistatud isiku isikukood ja sünniaeg.

### Raske rikkumise sisemine teavitus: ka automaatsel avalikustamisel ja ADR-vormilt

- Teavitus „Saabus teade Eestis avastatud raske rikkumise kohta“ tekib nüüd ka siis, kui vormi avalikustab automaatne e-toimiku päring. Seni tekkis see ainult käsitsi avalikustamisel.
- Sama teavitus tekib ADR-vormi avalikustamisel ja avalikustatud ADR-vormi uuesti salvestamisel, kui vormil on MSI, VSI või SI rikkumine.
- Kontrolli tulemus ei loe: teavitus tuleb ka „Hoiatusega“ vormi puhul.

### Välisriigi rikkumise kontrollkaart: rikkumise andmed on rikkumise juures

- Valitud rikkumise karistus, märkused ja soovitatud meetmed on kohe selle rikkumise all, mitte rühma loendi lõpus.
- Kuupäevaväljad on piisavalt laiad, et aasta oleks täies pikkuses näha.

## 2026-12-28

### Välisriigi rikkumise kontrollkaart: NCR-teate andmed on kaardil näha

- NCR-teatest loodud kaardil on väljade all väikeses hallis kirjas teates olnud algne väärtus („NCR: …“), nii muutmisel kui ka vaatamisel. Kui ametnik välja muudab, jääb algne väärtus nähtavale.
- Näha on ka teate andmed, millel kaardil oma välja ei ole: teate number ja aeg, päringu allikas ja eesmärk, kontrolli tulemus, kergema rikkumise kuupäev, rikkumise ja selle tuvastamise kuupäev, edasikaebamise võimalus ning kõik määratud ja taotletud karistused koos tunnuse, kuupäevade, täitmise ja kestusega.
- Kui teates on ühe rikkumise eest määratud mitu karistust, kantakse kaardile kõik, mitte ainult esimene. Lisakaristused on ka väljatrükil. See kehtib uutele kaartidele.
- Kaardi seos NCR-teatega kadus varem esimesel salvestamisel. Nüüd see säilib ja varem salvestatud kaartidel leitakse seos üles.
- Kasutusjuhendis on kaardi loomine NCR-teatest samm-sammult koos piltidega.

### Tegevusloa kontroll (CTUD): vastusest saab luua koondkontrollkaardi

- Kui väljuva päringu vastuses on ettevõte leitud, on lehel nupp „Loo koondkontrollkaart“. Uue kaardi üldosas on ette täidetud ettevõtte nimi, riik, aadress, tegevusloa või ärakirja number ning päringus olnud sõiduki number ja riik. Kõiki välju saab muuta.
- Kui vastuses on mitu ärakirja ja päringus numbrit ei olnud, jääb loa number tühjaks ja ametnik valib selle ise.

### Meeskonnaliikme kontrollkaart: „Rakendatakse“ ja sõidumeeriku liik tulevad autojuhi kaardilt

- Autojuhi sõidu- ja puhkeaja kaardil tehtud märge „Rakendatakse“ ja sõidumeeriku liik kanduvad meeskonnaliikme kaardile. Päevade arve üle ei kanta.
- Kui ametnik on meeskonnaliikme kaardile sisestanud teise väärtuse, seda üle ei kirjutata.

### X-tee: uus teenus veoettevõtte riskiskoori küsimiseks

- Teenus `EttevoteRiskiskoor` tagastab registrikoodi järgi ettevõtte nime, riskiskoori, skoori värvi ERRU koodina ja arvutuse kuupäeva. Ilma registrikoodita tagastatakse kõik ettevõtted, kellele on skoor arvutatud, ja värvikoodi järgi saab küsida näiteks ainult punased. Vastus on lehekülgede kaupa (vaikimisi 100, kuni 1000 ettevõtet lehel).
- Teenus on ka arendaja-mockis väljamõeldud ettevõtetega, et liidestuja saaks lehti ja värvi järgi küsimist enne kasutuselevõttu proovida.

### Välisriigi rikkumise kontrollkaart: hoiatus tõenäolise duplikaadi kohta

- Hoiatus ilmub, kui süsteemis on juba kontrollkaart, millel on sama teate saatnud riik, kontrolli kuupäev, sõiduki registreerimisnumber ja samad rikkumised (koodid ja kergemate rikkumiste arv). Ettevõtte registrikoodi enam ei nõuta, seega töötab hoiatus ka korduvast NCR-teatest loodud kaardil.
- Hoiatus on nüüd ka uue kaardi loomise lehel ja sisaldab linki varasemale kaardile (avaneb uues kaardis). Salvestamist hoiatus ei takista.
- Registreerimisnumbri võrdlus ei arvesta tühikuid, sidekriipse ega tähesuurust. Arvesse läheb kaardi viimane versioon, kustutatud kaardid enam hoiatust ei anna.

## 2026-12-21

### ERRU: liikmesriigi päringule saadetakse vastus pärast päringu vastuvõtu kinnitamist

- NU, NCR ja RSI päringute korral vastab LJVIS2 Hubile kõigepealt, et päring on vastu võetud, ja saadab kinnituse või vastuse alles pärast seda. CGR ja CTUD toimisid nii juba varem. Varem läks NU kinnitus teele enne vastuvõtu kinnitamist, mis võis põhjustada päringu ajalõpu saatja poolel.
- Iga Hubile saadetud ERRU sõnumi kohta kirjutatakse logisse sõnumi tüüp, technicalId, workflowId ja Hubi HTTP staatus.
- Kui vastuse saatmine Hubile ajutiselt ebaõnnestub, proovitakse uuesti 2 ja seejärel 5 sekundi pärast (edasi iga 30 sekundi järel), et vastus jõuaks veel Hubi vastuseaknasse.

## 2026-12-18

### Kontrollvormid: rikkumise otsing leiab rikkumise ka alamtasemelt ja kirjeldusest

- Sõidu- ja puhkeaja vormis otsis rikkumise lisamise otsing varem ainult esimese taseme kirjeid. Nüüd otsitakse nime, koodi ja kirjelduse (artikli) järgi kõigil kolmel tasemel ning leitud rikkumise grupp näidatakse otsingutulemuses koos sobinud alamrikkumistega. Raskusastet (MI/SI/VSI) otsing ei arvesta.
- Tööinspektsiooni vormi rikkumise valik otsib nüüd ka kirjelduse (paragrahvi) seest, mitte ainult nime ja koodi.

### ERRU: CGR päringu „Saatmise tulemus teadmata" jätab integratsioonilogisse jälje

- Kui CGR päringu saatmise tulemus jääb teadmata (ühenduse viga, ajalõpp või Hubi ootamatu vastus), salvestatakse integratsioonilogisse Hubi HTTP staatus ja vastus (X-tee kaudu saates näidatakse veateates nii vahendaja kui Hubi staatust). Varem jäi põhjus nähtavale tegemata.

## 2026-12-16

### ERRU: CGR ja CTUD päringute tõrked on päringu vaates näha

- Kui ERRU saadab meie päringu kohta veateate, läheb päring seisu „Viga" ja plokk „Päringu vastus" näitab selgitust koos ERRU koodi ja tekstiga. Juba vastuse saanud päringut veaks ei muudeta.
- Päring, millele 60 minuti jooksul vastust ei tule, ei jää enam olekusse „Päring saadetud", vaid näitab „Vastust ei saadud". Päringut saab uuesti saata ja hilinenud vastus kuvatakse ikkagi.
- Saabunud päringul on näha, kui meie vastus jäi hiljaks, lükati tagasi või päringule vastati veateatega. Ka päring, mis ei jõudnud töötlemiseni, salvestatakse nüüd veaseisus mainepäringuna.
- Sama kehtib tegevusloa kontrolli (CTUD) päringute kohta: veaseis ja selgitus on näha plokis „Päringu vastus“.
- Varasemaid, juba toimunud tõrkeid tagantjärele päringutele ei lisata; vanad vastuseta päringud märgib uus töö veaseisu esimesel käivitusel.

## 2026-12-16

### Migratsioon: kattuvad vorminumbrid leitakse enne laadimist

- Kui LJVIS1 vormi number on LJVIS2 andmebaasis juba kasutusel, peatub andmete ülekanne kohe alguses ja aruanne loetleb kattuvad numbrid. Varem selgus see alles ülekande lõpus, kui kogu tulemus tagasi pöörati.

## 2026-12-15

### ERRU: CGR päringu vastuses on Eesti vastuse saatjaks Kliimaministeerium

- Eesti vastuse (leiuga) vastust esitavaks pädevaks asutuseks oli varem Transpordiamet. CGR puhul vastab Eesti poolt Kliimaministeerium, nüüd saadetakse ja kuvatakse see. Varem salvestatud vastuseid ei muudeta. CTUD, NCR ja RSI jäävad endiseks.

### ERRU: CGR vastuses on veoettevõtja aadress veoettevõtjate tabelis

- „Hallatavad veoettevõtjad“ tabelis on uus veerg „Veoettevõtja aadress“.
- Eesti vastuse juures ei näidata enam veokorraldusjuhi aadressi, sest see on tegelikult ettevõtte aadress. Välisriikide vastustes näidatakse veokorraldusjuhi aadressi edasi. Meie väljuv vastus ei muutu.

## 2026-12-14

### Haldus: uus leht „X-tee päringud“

- Lehel saab valida X-tee päringu, täita selle kohustuslikud ja vabatahtlikud väljad ning näha kogu vastust. Esimesed päringud on isiku karistused (e-toimik) ja veokorraldaja hea maine (MTR).
- Eraldi menüüpunkt „Isiku karistused“ on eemaldatud, vana aadress suunab uuele lehele.
- Vastus kuvatakse JSON-ina (XTR algset XML-i ei tagasta). Kui päring ebaõnnestub, näidatakse X-tee veateadet.
- Isiku karistuste päring lisab nüüd Eesti isikukoodiga isiku kohta Andmejälgija kirje.

### ERRU: pika linnanimega aadress ei jäta enam CGR ja CTUD päringut vastuseta

- MTR annab ettevõtte aadressi linnaväljal kogu haldusüksuse (nt „Väike-Maarja alevik, Väike-Maarja vald, Lääne-Viru maakond"), ERRU lubab seal kuni 50 märki. Sellise ettevõtte puhul jäi vastus küsivale riigile saatmata ja päring lõppes ajalõpuga. Nüüd jääb linnaks esimene osa ja ülejäänu lisatakse tänava-aadressi järele. Lühemaid aadresse ei muudeta.

### CI: ERRU adapteri andmebaasitest ei kuku enam juhuslikult

- Test ootab nüüd, kuni PostgreSQL võtab vastu TCP-ühendusi, mitte ainult Unixi socketi omi. Rakenduse käitumine ei muutu.

### Konteineri image'ite uuendused

- Uuendati CronManageri, DataMapperi, Liquibase'i, PDF-teenuse ja s3-proxy image'ite süsteemipakid ja sõltuvused (sh WeasyPrint 66 → 70 ja PostgreSQL JDBC draiver 42.7.12). Runtime image'itest eemaldati kasutamata tööriistad (npm, pip, lpm, üleliigsed JDBC draiverid). Kasutajale muutust ei ole.

### ERRU: sissetulevate päringute MTR-otsingu tõrge päris MTR-i seadistusega

- Kui sissetulevate CTUD ja CGR päringute MTR-otsing on suunatud päris MTR-ile, ei lisanud süsteem sisemisele otsingule teenusetokenit ja otsing lükati tagasi (403). Nüüd saadetakse token ka meie enda `lookup-mtr` aadressile. Muudel aadressidel tokenit endiselt ei saadeta.

## 2026-12-13

### MTR veokorraldaja hea maine päringu muudatus

- MTR-ist saab veokorraldajat otsida ainult nime ja sünniaja järgi (7a), ainult pädevustunnistuse järgi (7b) või mõlemaga. Varem pidid kõik andmed korraga olemas olema ja teise liikmesriigi osaliste andmetega päring jäi vastuseta.
- Kui MTR leiab mitu veokorraldajat, ei vasta süsteem küsivale riigile enam „ei leitud“, vaid saadab veateate.
- Ühenduse veoloa staatus teisendatakse MTR-i eestikeelsest väärtusest ERRU väärtuseks (aktiivne → Active, peatatud → Suspended, tühistatud ja kehtetu → Withdrawn, aegunud → Expired). See puudutab hea maine (CGR) ja veoettevõtja andmete (CTUD) vastuseid.
- Kui registris on ettevõtte aadress puudulik, ei jää CGR ja CTUD vastus enam saatmata: puuduvale aadressiväljale märgitakse `-` ning veokorraldaja puudulik aadress jäetakse vastusest välja.
- Kui MTR ei anna sünniaega või pädevustunnistuse andmeid, võetakse need küsija päringust (ainult siis, kui otsing käis nende järgi). Muul juhul saab küsiv riik veateate.
- „E-toimiku X-tee logid“ lehel on vaikimisi näha ka MTR-i hea maine päringud koos saadetud päringu ja saabunud vastusega. Teenuse veerg on nüüd alati nähtav.

## 2026-12-09

### TIM 0.5.0-alpha

- Autentimisteenus (TIM) uuendati versioonile 0.5.0-alpha (varem 0.4.1-alpha). Sessiooni- ja JWT-küpsis on nüüd `SameSite=Strict` (oli `Lax`) ning TIM kontrollib käivitumisel nõrku vaikeväärtusi (`APP_ENV=prod|staging` korral keeldub käivitumast; meie keskkondades `APP_ENV` TIM-ile seatud ei ole, seega ainult hoiatused). Sisselogimise vool tuleb pärast paigaldust testis üle kontrollida.

### XTR 0.6.1-rc

- X-tee väljumispunkt (XTR) uuendati versioonile 0.6.1-rc (varem 0.5.0-rc). Upstream sisaldab nüüd XML-olemite (`&quot;` jt) parandust, seega kohalik XTR-i lähtekoodiehitus ja plaaster eemaldati. Uus XTR ei loe proxy keskkonnamuutujaid (`HTTP(S)_PROXY`, `ALL_PROXY`); meie keskkondades neid ei kasutata. Kasutajale muutust ei ole.

### CronManager 0.3.0-alpha

- Ajastatud tööde teenus (CronManager) uuendati versioonile 0.3.0-alpha (varem 0.2.4-alpha). Uus turvakontroll keeldub mitte-dev keskkonnas käivitumast, kui tööde kaustas on arenduse/mocki nimega faile; meie tööde nimed on kontrollitud ja sobivad. Kasutajale muutust ei ole.

### Ruuter 0.14.0-rc

- Ruuter uuendati versioonile 0.14.0-rc (varem 0.12.1-rc). Muudatused: Ruuteri sammude logides ei kuvata enam konstantide (nt tokenite) lahendatud väärtusi, vaid sümbolkuju, ning lisandub valikuline jälgimise (OTLP) eksport, mis on vaikimisi väljas. Kasutajale muutust ei ole.

### Resql 0.6.0-alpha

- Andmebaasikiht (Resql) uuendati versioonile 0.6.0-alpha (varem 0.5.1-alpha). Lisandub valikuline jälgimise (OTLP) eksport, mis on vaikimisi väljas, ning turvaparandus sõltuvuses. Kasutajale muutust ei ole.

## 2026-12-08

### E-toimiku kehtivad karistused: täiendavad andmed

- Tabeli kohal on päritud isiku nimi, isikukood, sünniaeg ja muud e-toimikus olevad isikuandmed (sugu, kodakondsus, emakeel, haridus, perekonnaseis jm, kui need on täidetud).
- Uus veerg „Otsus“: otsuse kuupäev, liik ja number.
- Karistuse juures on näha, millise karistuse see asendas ja kas isik on allutatud käitumiskontrollile.
- Karistuse täitmise juures on sundtäitmise olek.

### E-toimiku kehtivad karistused: menetleja asutus

- Karistuste tabelis on uus veerg „Menetleja asutus“.

### E-toimiku kehtivad karistused: jõustumise kuupäev, lõpetatud karistused ja järjestus

- Parandatud: „Otsuse jõustumise kuupäev“ näitab jõustumise päeva, mitte otsuse tegemise päeva.
- Teise karistusega lõpetatud karistus on märgitud ja seda ei arvestata kehtivate karistuste arvus ega summas.
- Uuemad süüteod on nimekirjas eespool.

### E-toimiku kehtivate karistuste kaart näitab karistuse andmeid

- Parandatud: kvalifikatsioon, karistuse liik, süüteo aeg ja summa jäid tühjaks, kuigi teenus need tagastas.
- Uued andmed: menetluse number, märkused, päevamäärad või kestus, tasumise tähtaeg täitmata karistusel ning kokkuvõte (karistuste arv, täitmata arv, mõistetud summa).

### E-toimiku kehtivate karistuste päring: parandatud viga `Client.InvalidQuery`

- Päring ebaõnnestus, sest teenus nõuab ka järelepärija (asutus) ja kasutaja (ametnik) elemendil isiku tüüpi. Tüüp on nüüd päringus kirjas.

### Koondvorm: juhi andmete kõrval kuvatakse sama isiku varasemad kontrollkaardid

- Kui juht või meeskonnaliige on tuvastatud (nimi ja isikukood või sünniaeg, nt pärast rahvastikuregistri otsingut), kuvatakse tema andmete kõrval isikuga seotud koondkontrollkaartide arv ja nimekiri. Alamvormid on koondkaardi all taandega. Nimekiri on nähtav vormi loomisel, vaatamisel ja muutmisel.
- Näidatakse ainult kinnitatud ja avalikustatud alamvorme. Link on ainult avalikustatud vormil ja avaneb uues brauserikaardis.
- Rikkumisega alamvorm ja selle koondkaart on punased ja märgitud sõnaga „Rikkumisega“.
- Isik sobitatakse Eesti või välisriigi isikukoodi või eesnime, perekonnanime ja sünniaja järgi. Juhi sõidu- ja puhkeaja vorm kuulub nimekirja ainult siis, kui isik oli sellel kontrollil juht, meeskonnaliikme vorm siis, kui vorm on koostatud tema kohta.
- Uus päring `POST /v1/control-forms/compound-form/read/related-by-person`, uus DSL-test `DSL-tests/forms/related-by-person.test.yml`.

### Töölaud: väärteomenetluse tähtaja ületanud kontrollkaardid punaseks

- Salvestatud või kinnitatud kontrollkaardi rida on töölaual punane alates 15. päevast (kiirmenetlus) või 45. päevast (üldmenetlus) pärast sõiduki kontrolli kuupäeva (Eesti kalendri järgi). Kiirmenetluse tähtaega loeti seni menetluse alustamisest.
- Reegel kehtib nüüd ka sõidu- ja puhkeaja alamvormidele (seni ei arvutatud neile tähtaega) ja Transpordiameti kontrollkaardile.
- LJVIS1-st üle toodud avaldamata vormid, millel on kiir- või üldmenetlus, on samuti punased, seega võib ridu olla alguses palju.

### E-toimiku X-tee alamsüsteem on keskkonnapõhine

- Uus konstant `ETOIMIK_SUBSYSTEM_CODE` (vaikimisi `etoimik`, dev keskkonnas `etoimik-arendus`). Ruuter saadab selle XTR-ile kõigis e-toimiku päringutes: kvalifikatsioonid, kehtivad karistused, klassifikaatorid ja otsuste öine sünk.
- Kui konstant seadetest puudub, kasutatakse `etoimik`.

### Uus õigus „Ettevõtte raskest rikkumisest teavitamine“

- Vedaja teavitamiseks on nüüd eraldi õigus `carrier_notification.send`. Ilma selleta ei näe kasutaja linnukest ega nuppu „Teavita vedajat rikkumisest“ ja server teavitust ei telli. Varem käis teavitamine kaasas vormi täitmise õigusega.
- Kehtib sõidu- ja puhkeaja vormidel (juht, kaasjuht), TRAM-i kontrollkaardil, mootorsõiduki ja haagise tehnovormil ning välisriigi rikkumise kaardil. Vormi täitmiseks on endiselt vaja vormi kirjutusõigust.
- Välisriigi rikkumise kaardil jääb õiguseta kasutaja salvestamisel ja kinnitamisel varem märgitud linnuke muutmata. Juba tellitud teavitus läheb avalikustamisel teele ka siis, kui avalikustajal õigust ei ole.
- **Pärast paigaldust:** õigus lisatakse automaatselt ainult grupile „Super Admin Group“. Teistele gruppidele, kes peavad vedajat teavitama (näiteks Transpordiameti grupid), lisab haldur selle grupihalduse vaates.

## 2026-12-02

### Kehtivate karistuste päring e-toimikust (asendab MISP2 karistusregistri päringu)

- Karistusregistri õigusega (`control_form.punishment_register`) kasutaja saab täidetud vormilt mis tahes ajal teha päringu e-toimiku X-tee teenusesse `LeiaIsikuteKehtivadKaristused/v6` ja näha isiku kehtivaid karistusi. Kaart „Isiku kehtivad karistused (e-toimik)" on koondvormil, tehnilise kontrolli, ADR-i ja sõidu- ja puhkeaja vormil ning TRAM-kontrollkaardil. Veo katkestamise otsusel, Transpordiameti vormidel (välisriigi rikkumine, hea maine) ja Tööinspektsiooni vormil kaarti ei ole.
- Tabelis on iga kehtiva karistuse kohta kvalifikatsioon, liik, määr, seisund, süüteo toimepanemise kuupäev, otsuse jõustumise kuupäev ja karistuse täitmise info. Kui täitmise infot ei ole (nt rahatrahv on tasumata), kuvatakse „Karistuse täitmise info puudub". Kui kehtivaid karistusi ei ole, näitab kaart seda sõnumina.
- Päritav subjekt valitakse rippmenüüst „Isik: …" või „Ettevõte: …". Andmed tulevad avatud vormilt ja neid kaardil muuta ei saa: Eesti isikul isikukood, välisriigi isikul ees- ja perekonnanimi ning sünniaeg, ettevõttel vedaja registrikood (ainult Eesti ettevõte). Juriidilise isiku päring läheb e-toimikusse `JuriidilineIsik` tüübiga ja registrikoodiga.
- Uus leht Haldus > Isiku karistused (nähtav, kui kasutajal on `control_form.punishment_register` ja `xtee.query`): kasutaja valib füüsilise või juriidilise isiku ja täidab andmed ise (Eesti isikukood, välisriigi isiku nimi ja sünniaeg või registrikood). Päring logitakse, vormiga seost ei ole.
- Päring kasutab olemasolevat `xtee.query` õigust (nagu teised e-toimiku päringud), mistõttu kasutajal peavad olema mõlemad õigused. Klassifikaatorite nimed (liik, seisund, valuuta, seadustik) loetakse teenusest `AnnaKlassifikaatorid`; kui see ebaõnnestub, näidatakse koode ja kaardil on hoiatus.
- Iga päring logitakse e-toimiku X-tee logisse (`etoimik.LeiaIsikuteKehtivadKaristused.v6`). Vormile andmeid ei salvestata.

### ERRU: sissetulevate CTUD ja CGR päringute MTR-otsing kasutab päris MTR-i

- Dev, test, prelive ja live keskkonnas vastab sissetulev CTUD ja CGR päringule nüüd päris MTR (X-tee `checkCommunityLicence` ja `checkTransportManagerGoodRepute` XTR-i kaudu), mitte Ruuteri mock. Konstandid `ERRU_MTR_ENDPOINT` ja `ERRU_CGR_MTR_ENDPOINT` osutavad `erru/ctud/lookup-mtr` ja `erru/cgr/lookup-mtr` endpointidele; väärtused kirjutab devops repo.
- Lokaalne compose ja CI jäävad mockile. MTR-i tehniline tõrge annab 502 ja päring jääb korratavaks (mitte vale "ei leitud" vastus).
- Kasutajale nähtavat muudatust ei ole.

## 2026-11-30

### ERRU: järjekorra cron käivitub iga 5 s (varem iga sekund)

- CronManager käivitab `erru-xtr-async-requests` nüüd iga 5 sekundi järel. Cron on pärast accept+detach muudatust ainult taastamiseks, sest CGR/CTUD töötaja käivitub sisenemisvoos. Koormustestis 30.11 algasid kõik 1898 töötaja käivitust sisenemisvoost ja 0 cron'ist.
- Iga sekund käivitus tegi ühe `xml-inbox/claim-due` päringu sekundis. Testi jooksul kasvas cron'i keskmine käivituse aeg 29 ms-lt 45 ms-ni ja `claim-due` p95 33 ms-lt 46 ms-ni (päring skaneerib 6 tunni akent).
- Taastamine ei aeglustu: töötaja kadumise korral hoiab rida lease (3 või 15 minutit), seega ei mõjuta 5 s tick Hubi 18 s akent.
- Hoiatus: kui keskkonnas pole accept+detach voogu, on cron ainus töötaja ja läbilase on väiksem (kuni 10 rida 5 s kohta). Sel juhul tuleb enne deploy'd kontrollida, et detach on peal.

### ERRU: CGR/CTUD töötaja käivitub kohe vastuvõtul, mitte järjekorra kaudu

- Koormustesti (27.11, 84,71% õnnestumist) põhjus oli, et CGR/CTUD vastused ootasid croni järjekorras ja Hubi 18 s aken sai ootamisega täis. Nüüd võtab `xtr/inbound/CheckGoodRepute_Request` ja `xtr/inbound/CheckTransportUndertakingData_Request` rea kohe enda nimele (`xml-inbox/accept`, 3 minuti lease), käivitab töötaja taustatööna (Ruuteri `detach`) ja vastab 202. Töötaja algab millisekundite jooksul ja iga päring töötab oma ajal, seega ühe aeglase MTR-kutse taga ei seisa teised read.
- Cron `erru-xtr-async-requests` jääb taastamiseks: rida, mille töötaja kadus (Ruuteri restart, lease aegub 3 minutiga), ja uuesti proovimisele saadetud read. CGR/CTUD rida, mille Hubi vastuseaken on möödas, suletakse `claim-due`-ga aegununa.
- Ülekoormus: Ruuteri `detach.max_inflight` (vaikimisi 256 protsessi kohta) piirab samaaegseid töötajaid. Kui piir on täis, vastab sisenemisvoog 500 (Hub proovib uuesti) ja rida jääb lease'i lõpuni, siis sulgeb cron selle aegununa. `detach` sammul ei ole `error:` haru. Piir tuleb seada Resqli ühenduste ja MTR-i võimsuse järgi.
- Ruuteri restart kaotab pooleli töötaja. Topelttöötlust ei teki, sest taastamine toimub lease'i aegumisel.
- Uus DSL-test `DSL-tests-internal/erru/xtr-inbound-async-detach.test.yml`. Kasutajale nähtavat muudatust ei ole.

### ERRU: CGR/CTUD järjekorra töötaja töötleb read samaaegselt

- Koormustesti (27.11) logid näitasid, et CronManager ei käivita uut tick'i enne eelmise lõppu. Järjekorra cron töötles 5 rida üksteise järel (ühe rea töö on ~360 ms, millest vastuse saatmine Hubile on 240 ms), käivitus kestis ~1,9 s ja tippkoormusel tehti 5 minutiga ~120 käivitust 300 asemel. Läbilaskevõime oli umbes 2 rida sekundis, sissetulek 2,9 sekundis, ja 27% CGR/CTUD päringutest aegus järjekorras.
- Cron annab nüüd kuni 10 võetud rida töötajale korraga (`parallel_http`, kuni 10 korraga). Käivituse kestus on ligikaudu kõige aeglasema rea kestus, teoreetiline läbilaskevõime kuni 10 rida sekundis. Ühe töötaja kutse viga ei peata teisi: rida taastatakse lease'i aegumisel.
- Päris MTR võib vastata kuni 35 s. Käivitus kestab siis kuni kõige aeglasema rea aja, sest järgmine tick ootab. Läbilaskevõime on ~10 rida / aeglaseima rea aeg.
- Uus DSL-test `DSL-tests-internal/erru/cron-parallel-workers.test.yml`. Kasutajale nähtavat muudatust ei ole.

## 2026-11-27

### ERRU: CGR/CTUD järjekord ei teeni enam aegunud päringuid ja töötleb rohkem

- Hubi koormustestis (26.11) jäid vastuseta kõik CGR ja CTUD päringud: järjekorra cron võttis iga 5 sekundi järel kolm rida vanimast otsast ja need olid juba Hubi vastuseaknast väljas. Nüüd sulgeb `xml-inbox/claim-due` aegunud CGR/CTUD read ühe käsuga (`processed`, põhjus „response deadline passed, answer not delivered") ja annab tööle järgmisena lõppeva tähtajaga rea. NU, NCR ja RSI ridu ei suleta, sest nende äriline tulemus peab sündima ka hilinenud vastuse korral.
- CronManager käivitab töötaja iga sekund (varem iga 5 s) ja iga käivitus võtab kuni 5 rida (varem 3). Rea lease on 15 minutit (varem 6): cron annab igale töötaja kutsele kuni 150 s, seega võib viies rida alata 600 s pärast võtmist. Teoreetiline lagi tõuseb 0,6 reast sekundis 5 reale sekundis. CronManager jätab tick'i vahele, kui eelmine käivitus kestab veel (vt 30.11 kirje).
- `claim-due` loeb sissetulekukviitungi veerud primaarvõtme alampäringutega. Varasem EXISTS-filter laskis plaanijal lugeda läbi kogu `erru.xml_inbox` tabeli (490 000 sõnumi juures 400 ms, nüüd 110 ms).
- Kasutajale nähtavat muudatust ei ole.

### Resql: uus kontroll jsonb-otsingule parameetriga

- Uus lepingutest `tests/contract/test_resql_jsonb_containment_param.py` keelab Resql-päringutes kuju `veerg @> jsonb_build_object(..., :parameeter)`. Selline päring võib korduvkasutatud prepared statement'i üldises plaanis indeksi kõrvale jätta ja lugeda läbi kogu tabeli (nagu `erru/nu/audit-event-exists` enne parandust). Erandid on X-tee teenused `isiku-kontroll` ja `isiku-ettevote-kontrollid`: nende üldine plaan on kontrollitud ja kasutab GIN-indeksit. Kasutajale nähtavat muudatust ei ole.

### ERRU: NU auditikirje kontroll ei loe enam kogu audit-tabelit

- Päring `erru/nu/audit-event-exists` otsis NU sissetuleva teate auditikirjet tingimusega `log_content @> jsonb_build_object(...)`. Resql kasutab sama prepared statement'it korduvalt ja PostgreSQL läks üle üldisele plaanile, mis luges läbi kogu `audit.audit_event` tabeli (kõik sündmusetüübid). Koormustesti järel kestis päring keskmiselt 330 ms ja aeglustus koos audit-tabeliga. Nüüd võrdleb päring `log_content->>'nuMessageKey'` ja seda teenindab uus osaline indeks `idx_ae_nu_inbound_message_key`. Päring võtab alla millisekundi. Kasutajale nähtavat muudatust ei ole.

## 2026-11-26

### Frontendi veebiserveri seadistus

- Veebiserveri vastuste päised ja taustateenustele edastatavad küpsised on korrastatud.
- Kui päring lükatakse liiga suurte brauseri küpsiste tõttu tagasi, kuvatakse selgitus ja link rakenduse uuesti avamiseks; kasutaja peab uuesti sisse logima.
- Päringute arv ajaühikus on piiratud; ületamisel vastab server veaga 429. Tavakasutust see ei mõjuta. Automaat- ja koormustestid, mis käivad läbi avaliku aadressi, peavad piiranguga arvestama.
- Frontendi Docker image'i käivituskasutaja on `nginx` (uid 101). Port ja seadistus ei muutu.
- Paigaldatud keskkondades jõustub muudatus siis, kui nii uus frontendi Docker image kui ka `ljvis2-devops` repo frontendi konfiguratsioon on paigaldatud.

### ERRU: töö lõpetamise päring (`xml-inbox/finish`) ei skaneeri enam kogu järjekorda

- Päring `xml-inbox/finish` võrdles `bigint` tüüpi id-d `number` tüüpi parameetriga. PostgreSQL ei saanud siis primaarvõtme indeksit otse kasutada ja luges läbi kogu `erru.xml_inbox` indeksi. Koormustestis kestis päring üle 1 s ja aeglustus koos ajalooga. Nüüd on parameeter `type: integer` koos `bigint`-teisendusega (`:inboxId::bigint`), nagu teistel id-parameetritel, ja päring võtab alla millisekundi. Sama parandus on tehtud EHAK-i asulate päringus (`ehak/list_cities_parishes`). Uus lepingutest (`tests/contract/test_resql_number_param_cast.py`) keelab teisendamata `number`-parameetri kasutamise. Kasutajale nähtavat muudatust ei ole.

### ERRU: NCR automaatsaatmise öötöö ei kutsu XTR-režiimis vana adapterit

- Öötöö `erru-ncr-autodispatch` kutsus ka režiimis `ERRU_NCR_TRANSPORT=xtr` vana adapteri lõpp-punkti `/internal/ncr/validate`. Kui `erru-xml-adapter-old` on peatatud, oleks see kutse katkestanud XTR-saatmise. Nüüd lähevad need tühikutsed ruuter-internali uude kõrvalmõjuta lõpp-punkti `erru/ncr/autodispatch-noop`. Kasutajale nähtavat muudatust ei ole.

### ERRU: sissetuleva järjekorra päring ei aeglustu enam koos ajalooga

- Taustatöö `erru_xtr_async_requests` päringud `xml-inbox/claim-due` ja `xml-inbox/due-oneway` lugesid vaadet `erru.xml_inbox_current`, mis arvutab iga kunagi vastu võetud sõnumi viimase oleku. Koormustestis kestis päring kuni 2,5 s. Nüüd loevad päringud ainult viimase 6 tunni avatud sündmusi uue indeksi `idx_xml_inbox_event_open_created` kaudu.
- Kui taustatöö on seisnud üle 6 tunni, ei võta see vanemaid avatud ridu enam ise üles. Need read tuleb panna järjekorda käsitsi (vt docs/integrations/erru-xml-recovery.md, „Resume an open inbox older than 6 hours"). Hubi korduskohaletoimetamine toob rea samuti tagasi. Kasutajale nähtavat muudatust ei ole.

## 2026-11-25

### Teavitused: `kontrollkaardiUrl` ei alga kaldkriipsuga

- Malli muutuja `kontrollkaardiUrl` on nüüd kujul `control-forms/tram-control-card/7`, ilma algava `/`-ta. Postkasti mallis tuleb kaldkriips ise lisada: `https://dev.liiklusvalve.ee/{{kontrollkaardiUrl}}`. Olemasolevaid malle (`…ee{{kontrollkaardiUrl}}`) tuleb vastavalt uuendada, muidu link katkeb.

### Teavitused: massi, pikkuse ja laiuse rikkumised vedaja teavitusse

- Vedaja Postkasti teavitus (`MSIViolationsList` / `VSIViolationsList` / `SIViolationsList`) ei sisaldanud sõidu- ja puhkeaja vormil valitud sõiduki massi, pikkuse ja laiuse rikkumisi (nt `SI922`, `VSI843`, `MSI701`, `SI924`, `VSI845`, `SI925`, `VSI846`). Nüüd lähevad need teavitusse nagu teised rikkumised. Kui vormil on ainult massi rikkumine, saadetakse teavitus samuti.

### Teavitused: tühjad malli muutujad Postkasti saatmisel

- Postkasti saadetavad tühjad malli muutujad (nt rikkumiste loetelu, kui sellist raskusastet pole) asendatakse tekstiga „-“. Varem lükkas Postkast tühja väärtuse tagasi veaga `NotNull` ja teavitus jäi staatusesse „Viga“. Saatmislogisse salvestatud väärtused jäävad samaks.

## 2026-11-24

### Välisriigi rikkumise soovitatud meede: ühine kaardistus

- Välisriigi taotletud karistuse (ERRU kood) põhjal tuletatud soovitatud meede arvutatakse nüüd ametniku vormil ja ettevõtja vaates ühe ja sama kaardistusega, nii et mõlemad näitavad alati sama meedet. Kasutajale nähtavat muudatust ei ole.

## 2026-11-23

### Ettevõtja töölaud: tekstid ja kontrollide tabel

- Riskitaseme lause on nüüd „Riskitase arvutatud ajavahemikus pp.kk.aaaa–pp.kk.aaaa toimunud kontrollide tulemuste põhjal“.
- Kontrollide tabelis on veerud „Kontrolli andmevormi number“, „Kontrolli kuupäev“ (kujul pp.kk.aaaa) ning „MSI/VSI/SI/MI rikkumiste arv“. Veerg „Kaalutud punktid“ on eemaldatud.
- Rikkumiste veergude infoikoon on nüüd nupp, mille selgitus avaneb ka klõpsuga: MSI – kõige raskem, VSI – väga raske, SI – raske, MI – kergem rikkumine.

### Ettevõtja vaade: kontrolli üksikasjad

- Kontrolli andmete plokis kuvatakse „Kontrolli kuupäev ja kellaaeg“ (pp.kk.aaaa hh.mm), „Kontrolli teostanud asutus“, „Autojuhi ees- ja perekonnanimi“ ning vajaduse korral „Meeskonnaliikme ees- ja perekonnanimi“. Maakond, aadress ja isikukoodid on eemaldatud. Teekasutustasu seisund ja märkus kuvatakse kontrolli andmete juures.
- Iga alamvormi juures on eraldi rida „Kontrolli tulemus“ (KORRAS, Hoiatus, Väärteomenetlus jne). Väärteomenetluse korral kuvatakse ka „Karistuse määramise alus“.
- Tuvastatud rikkumiste loetelus on kõik MSI, VSI, SI ja MI rikkumised kujul „kirjeldus (raskusaste) – määrus ja artikkel“. Varem puudusid sõiduki mass/pikkus/laius (nt SI924, VSI843), dokumentide ja kabotaaži rikkumised, tehnokaardi rikkumised (nt MSI302) ning ohtlike veoste kontrollkaardi rikkumised (nt VSI856), mida kontrollkaardil oli kirjas.

### Ettevõtja vaade: välisriigi rikkumise kontrollkaart

- Välisriigi rikkumise kontrollkaardi vaates kuvatakse „Kontrolli teostanud asutus“ (kaardile kantud välisriigi asutus ja riik) ning „Kaardi koostanud asutus“ (inspektori organisatsioon).
- Vaade on ettevõtjale mõeldud kokkuvõte tavalise tekstina: kontrolli aeg ja koht, ettevõte, juht, sõiduk, rikkumised koos sanktsioonide ja soovitatud meetmega. Ametniku sisemisi andmeid (teavituste valikud, haldusmenetluse kuupäevad ja otsus, inspektori andmed, andmete sisestamise kuupäev) ettevõtjale enam ei kuvata ega saadeta.
- Ettevõtjale ei näidata enam süsteemi automaatselt kirjutatud sanktsiooni märkust „ERRU penaltyTypeImposed=…“ ega ühtegi väljaspool vaates kuvatavat välja rikkumiste kirjete sees. Ametniku sisestatud märkused on ettevõtjale nähtavad nagu varem.

### Riskiskoor: välisriigi rikkumise kontrollkaardi rikkumised arvestatakse uuesti

- Välisriigi rikkumise (VR) kontrollkaardi rikkumisi ei arvestatud riskiskoori ega ettevõtja kontrollide tabelisse, sest rikkumiste salvestuskuju muutus ja arvutus luges vana kuju. Nüüd arvestatakse VR-kaardi MSI, VSI ja SI rikkumised uuesti ning kergemate rikkumiste arv (`minor_violations_count`) läheb MI veergu ja riskiskoori (kaal 1, nagu SP-kaartidel). Riskiskoorid uuenevad järgmisel ümberarvutusel.

### TIM uuendatud versioonile 0.4.1-alpha

- Autentimisteenus TIM on uuendatud versioonilt 0.3.0-alpha versioonile 0.4.1-alpha. Kasutajale nähtavat muutust pole, sisselogimine TARA kaudu töötab nagu varem.
- Teenuse vastused on karmistatud: tundmatute väljadega päringud lükatakse tagasi ja `/introspect` nõuab nüüd autentimist.
- Arenduskeskkonnas ja CI-s valmistab JWT võtme ning TARA-Mocki sertifikaadi ette eraldi `tim-init` teenus, sest uus TIM-i image ei sisalda shelli.

### SP-kontrollkaardi rikkumiste koodid ja massi koodid ERRU-sse

- SP-kontrollkaardi (autojuht, meeskonna liige, TRAM-kaart) raskete rikkumiste koodid vastavad nüüd ERRU koodidele: nt art 8 lg 6b `VSI865`, art 8 lg 8 `VSI866`, art 5 lg 1 `SI900`, art 3 `MSI201`, art 23 lg 1 `VSI817`, art 32 lg 3 `MSI202`, art 34 lg 5 p b alap v `SI948`, art 34 lg 6 `VSI868`, art 34 lg 7 `SI949`/`SI950`, art 36 `VSI829`/`VSI832`/`VSI833`, art 37 lg 1 `VSI834`, Rooma I `VSI874`. Raskusaste on alati koodi eesliide. Varem kasutasid need rikkumised massi, pikkuse ja laiuse koode (nt `VSI843`, `SI922`) või kohatäitjat `MI`. Salvestatud vormid viiakse uutele koodidele.
- Sõiduki massi, pikkuse ja laiuse rikkumiste koodid (`SI922`, `VSI843`, `MSI701`, `SI923`, `VSI844`, `MSI702`, `SI924`, `VSI845`, `SI925`, `VSI846`) jõuavad nüüd ERRU punktidesse ja NCR-teate raskete rikkumiste loetellu. Varem need sinna ei jõudnud. Olemasolevate vormide ERRU punktid arvutatakse uuesti, käsitsi lisatud punktid säilivad.
- Massi valikuaknas kuvatakse nüüd kood (nt `SI922 • 5% ≤ ... < 10%`), mitte ainult raskusaste.
- Raskusaste on nüüd igal VSI/SI/MSI-koodil võrdne koodi eesliitega (VSIxxx = VSI, SIxxx = SI, MSIxxx = MSI), nagu EL-i rikkumiste klassifikaatoris. Varem oli 28 rea raskusaste koodist erinev (enamasti MSI VSI-koodil). Parandus puudutab klassifikaatorit ja kõiki salvestatud vorme (autojuht, meeskonna liige, TRAM-kaart), sh aegunud ridu. **Riskiskoor:** enamikul parandatud ridadest langeb raskusaste MSI → VSI (kaal 90 → 30), ühel real (SI918) tõuseb VSI → SI; juba salvestatud vormide riskiskoor arvutub uuesti järgmisel arvutusel/salvestamisel.
- Vanas süsteemis puuduvad read on valikust eemaldatud: art 8 lg 8 teine (majutuskulud), kogu „Töökorraldus", art 33 lg 2 ja kogu „Salvestused". Varem salvestatud andmed jäävad vormidele alles ja peidetud rikkumised osalevad ERRU punktide arvutuses edasi, kui need on vormil valitud. Vaatamisrežiimis kuvatakse peidetud rikkumised endiselt nimega, uue valiku hulgas neid ei ole. Rikkumiste PDF-i koodikataloog sisaldab uusi ERRU koode.
- Rikkumistel, millel puudub ajaline täpsustus (nt Rooma I, lähetamine), kuvatakse koodi kõrval nüüd klassifikaatori tegelik raskusaste, mitte vana silt (varem nt „VSI843 • MSI“).

## 2026-11-20

### Teavitused: `kontrollkaardiUrl` sisaldab ainult teed

- Malli muutuja `kontrollkaardiUrl` on nüüd ainult tee kontrollkaardini (nt `/control-forms/tram-control-card/7`), ilma keskkonna aadressita, sest aadress võis tulla tühi. Keskkonna aadress tuleb lisada Postkasti mallis, nt `https://dev.liiklusvalve.ee{{kontrollkaardiUrl}}`; olemasolevaid malle tuleb vastavalt uuendada.
- Postkasti mallide seadetes täidetud vastuvõtja e-post kirjutab nüüd üle käivitaja antud aadressi (nt veoettevõtja e-post): teavitus läheb alati seadetes määratud aadressile. Varem kasutati seadete aadressi ainult siis, kui käivitaja aadressi ei andnud. Välja nimi seadete vaates on vastavalt täpsustatud.
- Saadetud teavituste logis on nüüd kaks veergu: **„Leitud aadress“** (nt äriregistrist leitud veoettevõtja e-post) ja **„Saadetud aadress“** (aadress, kuhu Postkasti saadeti — seadete aadress, kui see on täidetud, muidu sama mis leitud). Uuesti saatmine kasutab algset leitud aadressi.
- Muutuja kirjeldus teavituse liigi detailvaates on täpsustatud.

## 2026-11-19

### Turvalisus: loendi- ja otsingupäringute koormuse piiramine

- Loendite ja otsingute lehekülje suurus on nüüd piiratud: tavaliselt kuni 100 rida (grupi kasutajate loend kuni 1000), vähemalt 1. Lehekülje number on piiratud 100 000-ga. Varem sai väga suure `pageSize` väärtusega päringuga laadida terve tabeli ja rakenduse tööd aeglustada.
- Tekstiotsingute (nt vormi number, ettevõtte nimi, vabatekst) sisendist arvestatakse kuni 100 esimest märki.

## 2026-11-17

### Parandus: alamvormide numbrid ei kattu enam

- Sõiduki ja haagise tehnokaardil ning autojuhi ja meeskonnaliikme SP-vormil oli igaühel oma numbriloendur, mistõttu said näiteks sõiduk ja haagis mõlemad numbri `th-2026-00001`. Nüüd jagavad sõiduk ja haagis ühte `th-` numbrijada ning autojuht ja meeskonnaliige ühte `sp-` numbrijada, nii et samaaegselt salvestades ei teki kunagi kahte sama numbriga vormi.
- Koondvormi loomisel salvestatakse autojuht enne meeskonnaliiget ja sõiduk enne haagiseid, seega juhi ja sõiduki number on väiksem.
- Iga alamvormitabeli sees keelab andmebaas sama numbri kasutamise kahe eri alamvormi peal; tabelite vahel (sõiduk/haagis, juht/meeskonnaliige) tagab unikaalsuse jagatud numbrijada. Piirang kehtib uutele vormidele. Olemasolevaid numbreid (sh juba dubleerivaid) ei muudeta ega kontrollita.

### Parandus: haagise tehnokaardi teavitused näitavad haagise numbrit

- Haagise tehnokaardilt tekkivad teavitused (raske rikkumine, erakorraline ülevaatus, sõidukeeld) näitasid varem mootorsõiduki registreerimisnumbrit. Nüüd kuvatakse rida „Haagis: `<number>`“; kui haagise numbrit pole, jäetakse number teavitusest ära.
- Haagise veose kinnitamise probleemi korral tekib teavitus haagise tehnokaardilt (haagise numbriga), mootorsõiduki kohta seda ei tehta. Mootorsõiduki enda veose kinnitamise probleemi teavitus jääb alles.

### Failide üleslaadimine: lubatud ka tahhograafi .ddd fail

- Vormidele saab nüüd lisada manusena tahhograafi andmefaili (`.ddd`). Failitüüpide nimekirjas on `ddd` lisatud ka teadetesse. Server tuvastab `.ddd` faili laiendi järgi ja ainult siis, kui sisu ei sobi ühegi teise tuntud vorminguga (nt PDF-i sisuga fail `.ddd` nime all lükatakse tagasi). Suurusepiirang (20 MB) jääb samaks.
- Keskkondades, kus `S3_ALLOWED_MIME_TYPES` on üle kirjutatud (nt devops'i `s3-proxy.yaml`), tuleb sinna lisada `application/x-tachograph-ddd`.

## 2026-11-16

### ERRU XML-adapter viidud XTR peale (etapid 1-5)

- ERRU MOVEHUB 3.5 XML-i vahetust teenindab nüüd XTR-põhine `erru-xml-adapter` (vana Java-adapter on ajutiselt `erru-xml-adapter-old`). Väljaminevad sõnumid (NU, NCR, RSI, CGR, CTUD, vastused ja kinnitused) ning sissetulevad ühesuunalised sõnumid lähevad läbi XTR-i. Sissetulevad päringud (NU, NCR, RSI sünkroonselt; CGR ja CTUD kohese 202 vastuse ja taustatöötajaga) töötleb XTR-i taga Ruuter. ErrorNotification läheb endiselt vanale adapterile.
- Uus tehniline veerg `erru.xml_inbox.request_json` (CGR/CTUD taustatöötluseks) ja uus CronManageri töö `erru_xtr_async_requests` (iga 5 sekundi järel). Kasutajale nähtavat muudatust ei ole.
- Ülevaatuse parandused: vigase UUID-ga sõnumid lükatakse tagasi (400) mitte ei jää 503-tsüklisse, `xml-inbox/finish` kaitseb aeglase varasema katse eest, XTR-i väljamineva pordi (`/xml-out`) kaitseb sisemine teenusetoken ja vana Java-adapteri töötlejad lülitati sisse-väljalülitatavaks (`PROCESSING_WORKERS_ENABLED`), et sama sõnumit ei töödeldaks kaks korda.
- Taaste ja töökindlus: sünkroonselt töödeldud päringud (NU, NCR, RSI) salvestavad nüüd samuti oma päringu (`request_json`) ning sama taustatöö (`erru_xtr_async_requests`, kuni 3 rida korraga) võtab üles ebaõnnestunud ja aegunud lukuga read ning käsitsi uuesti ootele pandud read (varem ainult CGR/CTUD). `failed` read jäävad endiselt käsitsi taastada. Hubist tulev ErrorNotification salvestatakse inboxi (varem vastati 501), vastusele, mille töövoogu me ei leia, saadetakse Hubile ErrorNotification `ResponseNotCorrelated`. Väljamineva XML-i skeemikontroll on dev/CI-s `enforce` (skeemivigane sõnum Hubi ei lähe). XTR-i 401/404 vastus väljamineval kutsel loetakse selgeks tagasilükkamiseks (mitte `send_unknown`), NCR automaatsaatmine kontrollib enne XTR-i kohustuslikke välju. CI kontrollib, et genereeritud XTR-voogude failid vastavad generaatoritele. Ühesuunalised sõnumid (kinnitused, vastused), mille töötlus ajutiselt ebaõnnestus, lähevad nüüd samuti taastetööle (`xml-inbox/due-oneway`), CronManageri HTTP-timeout on 240 s, et partii ei katkeks, ja töötlemisel kinnitatud konfliktilogi ei kustu.
- Vana Java ERRU XML-adapter (`erru-xml-adapter-old`) jääb tagavaraks alles, kuni acceptance kinnitab XTR-i toimimise (etapp 6, lõplik eemaldus, tehakse eraldi). Väljaminevad ERRU sõnumid lähevad vaikimisi läbi XTR-i; tüübi kaupa tagasilülitus Java-adapterile on konstandi `ERRU_<TÜÜP>_TRANSPORT=adapter` muutus ja redeploy (konstant `ERRU_XML_ADAPTER` osutab vanale adapterile). Sissetulev liiklus läheb alati XTR-i. Vana adapteri töötajad on välja lülitatud (`PROCESSING_WORKERS_ENABLED=false`). XSD-vigase väljamineva sõnumi korral on tulemus nüüd saatmisviga (olek `error`, uuesti saadetav), mitte 422 enne reserveerimist; toodangus peab XTR-i `validate.outbound` olema `enforce`.

- ERRU sissetuleva sõnumi järjekord (`erru.xml_inbox`) on nüüd append-only (ADR-013): vastuvõtt jääb muutumatuks kviitungiks, olekumuutused lähevad uude tabelisse `erru.xml_inbox_event` (INSERT-only, võrdle-ja-vaheta unikaalse `(inbox_id, seq)` abil), konfliktilogi tabelisse `erru.xml_inbox_conflict`, kehtiv olek on vaates `erru.xml_inbox_current`. Resql-mallid `xml-inbox/*` ei kasuta enam UPDATE-it. Käsitsi taaste on nüüd `received` sündmuse lisamine (vt docs/integrations/erru-xml-recovery.md). Kasutajale nähtavat muudatust ei ole.

### Teavitused: vanemate teavituste lehitsemine

- Teavituste lehel kuvati varem ainult 20 uuemat teavitust ja vanemaid ei saanud vaadata. Lehel on nüüd nupud „Eelmine" / „Järgmine" ja lehenumber („Leht X / Y"). Teavitusi ei kustutata. „Märgi kõik loetuks" arvestab kõiki lugemata teavitusi, mitte ainult jooksval lehel nähtavaid.

## 2026-11-12

### Parandus: sõidu- ja puhkeaja rikkumiste raskusastmed ei avanenud

- Eelmise muudatusega (menüü avaneb üles) jäi üles avanev raskusastmete menüü ekraanist välja ega olnud nähtav. Nüüd avaneb menüü üles ka nähtavana (sõidu- ja puhkeaja rikkumised ning autojuhi lähetusnõuete rikkumised).

### Parandus: GitLabi CI-konfiguratsioon viidud vastavusse GitLabi main'iga

- `.gitlab-ci.yml` oli GitHubis vana (standard-service-delivery 0.1.0 + per-image 6.6.0 komponendid), mistõttu iga image ehitati ja skaneeriti kaks korda ning järgmine sünkroon oleks GitLabi `main`-i parandatud CI üle kirjutanud. Fail on nüüd identne GitLabi `main`-iga (standard-service-delivery 0.2.3, üks töö image'i kohta). Kasutajale nähtavat muudatust ei ole.

## 2026-11-11

### Parandus: GitHubi CI-workflow ei käivitunud

- `.github/workflows/ci.yml` ei käivitunud alates 4.11 (commit `ea4b2f09`): ERRU adapteri töö kasutas job-taseme `env`-is `runner.temp`, mida seal kasutada ei tohi, ja GitHub lükkas kogu workflow'i tagasi (0 sekundit, „workflow file issue"). Muutuja seatakse nüüd töö esimeses sammus. Kasutajale nähtavat muudatust ei ole.

### Parandus: välisriigi rikkumise vormi ehitusviga

- Välisriigi rikkumise vormi „Teise riigi soovitatud meetmed" valiku tüübiviga (`tsc -b`) peatas GitLabi frontendi ehituse. Kasutajale nähtavat muudatust ei ole.

### Tehnokontrolli PDF: veose kinnitamata jätmise korral pikk kontrollkaart

- Kui tehnovormil on märgitud viga (sh „Veose kinnitamine"), prinditakse pikk kontrollkaart vigade ja märkustega, mitte lühike „Korras" kontrolliakt. Varem jäi tulemus veose kinnitamise vea korral „Korras" ja prinditi kontrolliakt, mis oli eksitav. „Korras" kontrolliakt prinditakse ainult siis, kui vigu pole märgitud.

### Sõidu- ja puhkeaja kontrollkaardi PDF: kategooriad ja veoliigi täpsustus

- Sõiduki kategooria rida on nüüd otse mootorsõiduki rea all (enne haagiste rida).
- Haagise kategooria on haagise numbri järel kujul „Kategooria: O3".
- Veoliigi täpsustus (nt „EL või EMP liikmesriikide või Šveitsi vaheline vedu") on PDF-ilt eemaldatud; alles on ühenduse tegevusloa ärakirja number.
- „Sõidumeeriku andmeid ei laaditud alla" rida kuvatakse ainult siis, kui see on vormil märgitud (tühjal vormil jääb alles). „Teise juhi andmed" pealkiri kuvatakse ainult siis, kui teine juht on määratud. Päevade arvu lahtris ei kuvata enam „None".
- „Kontrolli koht" näitab tee nimetust (nt „TALLINN - NARVA"), mitte klassifikaatori koodi („tallinn_narva"). Nimetus loetakse PDF-i koostamisel klassifikaatorist ROAD_NAME.

### Vedajale raske rikkumise kiri ka rikkumiste valiku aknast valitud rikkumiste puhul

- Sõidu- ja puhkeaja (juht ja kaasjuht) ning TRAM-kaardi vormil rikkumiste valiku aknast valitud rikkumised (nt „VAHEAJAD_561_01_VSI") on salvestatud ilma numbrita koodiga ja raskus on eraldi väljas. Vedajale saatmise teenus ei tuvastanud neid ja kirja ei saadetud. Nüüd loetakse raskus (MSI, VSI, SI) ka sellest väljast ja kirja rikkumiste loetellu lisatakse rikkumise kood koos nimetusega. MI-rikkumisi kirjas endiselt ei loetleta ega käivita need saatmist.

### Raske rikkumise desktop-teavitus tuleb ka sõidu- ja puhkeaja ning TRAM-kaardi rikkumistest

- Sõidu- ja puhkeaja (juht ja kaasjuht) ning TRAM-kaardi avalikustamisel ja avalikustatud vormi salvestamisel ei tekkinud „Eestis avastatud raske rikkumine" teavitust, kui rikkumine oli valitud rikkumiste aknast (nt „VAHEAJAD_561_01_MI"). Tuvastus ootas koodis numbrit (nt „SI912") ega lugenud rikkumise raskust. Nüüd arvestatakse ka rikkumise raskust (MSI, VSI, SI, MI).
- Vedajale saatmise teenus (`send-carrier-from-request`) loeb raskust endiselt ainult koodi järgi; see on eraldi töö.

### Haldus > Logid: räsiahela kontrolli nupp

- Kasutajal, kellel on õigus `audit.verify`, on Haldus > Logid lehel nupp „Kontrolli räsiahelat". Tulemus kuvatakse lehel: kas ahel on terviklik ja mitut kirjet kontrolliti, või milline on esimene rikutud kirje. Ilma õiguseta nuppu ei näidata.

### Õiguste pealkirjad lühemaks

- Õiguste „Kasutajagrupi liikmete nimekiri …" kirjeldustest on eemaldatud sõna „pagineeritud".
### Sõidu- ja puhkeaja vorm: rikkumise valiku rippmenüü ei kata nuppe

- Rikkumiste valiku aknas avanes alumiste ridade rippmenüü alla ja kattis „Tühista" ja „Vali" nupud. Nüüd avaneb menüü üles, kui akna sisus ei ole all piisavalt ruumi.

### Välisriigi rikkumise vorm: rikkumise rida ei kordu

- Valitud rikkumise ees oli kaks peaaegu sama rida („Hoiatus MSI101 …" ja „MSI101 … — Kontrolli tulemus"). Nüüd on üks rida: linnuke koos pealkirjaga „`<rikkumine>` — Kontrolli tulemus".
- Välisriigi taotletud karistus ei ole enam rea ees, vaid plokis „Teise riigi soovitatud meetmed" (endine „Meetmed"): taotletud meede on märgitud, taotluse puudumisel on märgitud „Puuduvad".
- Märkuste kaardilt on pealkiri „Teise riigi soovitatud meetmed" eemaldatud.

### Turvaaudit (esmane raport): seansihaldus, päised, sisendid, konteinerid

- Seanss: esindusrolli vahetamine ja esindatavate ettevõtete laadimine väljastavad uue JWT; nüüd tehakse eelmine token kehtetuks, nii et väljalogimine lõpetab seansi tegelikult. Lisaks logitakse kasutaja välja 30 minuti passiivsuse järel.
- Veebileht saadab nüüd Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy ja Permissions-Policy päised; nginx ei avalda enam oma versiooni.
- NU sobimatusteade: veokorraldaja nime, sünnikoha ja tõendi numbri väljad ei luba märke `<` ja `>` (kontroll vormis ja serveris).
- Failide üleslaadimine: faililaiendit kontrollitakse nüüd ka serveris (peab vastama faili tegelikule tüübile) ning veateated ei avalda tehnilisi detaile.
- Konteinerid s3-proxy, nysiis, xtr-mock, erru-hub-mock ja erru-xml-adapter-old töötavad mitte-root kasutajana.

### Postkasti saatmise vea põhjus on nüüd väljasaadetud kirjade logis loetav

- Kui Postkast saadetud teavituse tagasi lükkas või ei vastanud, kirjutati väljasaadetud kirjade logisse („Veateade") valemi tekst, mitte tegelik põhjus. Nüüd on seal Postkasti vastuse olek ja sisu (nt „PK HTTP 400: …"). Sama parandus on staatuse käsitsi kontrollimisel ja öises staatuste sünkroonimises.
- Vedajale raske rikkumise teavituse saatmise tõrke põhjus tuleb nüüd välja nende kirjete põhjal.

## 2026-11-10

### ERRU: NU saatmise transpordi lüliti

- Väljuv NU (`POST /v1/erru/nu/send`) saab saata kas Java-adapteri (`adapter`, vaikimisi) või XTR SOAP-silla (`xtr`) kaudu; valik on konstant `ERRU_NU_TRANSPORT`. Tagasi vanale: konstant `adapter` ja Ruuteri restart. XTR-tee ei tee XSD-valideerimist (Hub vastab veale Faultiga) ja Hubi kinnitusest ei kirjutata veel liikmesriikide read (`nu/inbound-ack`). Kasutajale nähtavat muudatust ei ole, kuni konstanti ei muudeta.

### ERRU: XTR-põhise silla pildi Dockerfile

- Lisatud `docker/erru-xml-adapter/Dockerfile`: sama paigatud XTR mis `docker/xtr`, nelja Hubi WSDL-iga sees. Kasutajale nähtavat muudatust ei ole.
- CI ehitab nüüd kaks pilti (`erru-xml-adapter-old` Java-adapter ja `erru-xml-adapter` XTR-sild), SBOM-id ja release-pin dev-keskkonda.

## 2026-11-09

### ERRU: adapteri ümbernimetamine ja XTR-põhine SOAP-sild (alus)

- Java-adapter on nüüd `erru-xml-adapter-old` (kataloog, compose, konstant `ERRU_XML_ADAPTER`). Teenusenimi `erru-xml-adapter` kuulub uuele XTR-põhisele ERRU SOAP-sillale, sest stesta-gateway suunab Hubi liikluse nime järgi. Kasutajale nähtavat muudatust ei ole.

### Teavitused: malli muutuja `kontrollkaardiUrl`

- Iga Postkasti saadetav teavitus kannab nüüd malli muutujat `kontrollkaardiUrl` — linki konkreetsele kontrollkaardile selle keskkonna avalikul aadressil. Postkasti malli mapping saab seda kasutada kujul `{{kontrollkaardiUrl}}`. Teavituse liigi detailvaates on muutuja malli muutujate tabelis näha.

### ERRU: Hubi WSDL-ide leht kasutab vaikeaadressi

- Haldus > ERRU lehe Hubi baasaadress võetakse konstandist `ERRU_HUB_WSDL_BASE`, kui see on seatud; muidu kasutatakse acceptance Hubi vaikeaadressi. Seega töötab leht ka siis, kui keskkonna `constants.ini` pole uuendatud.

### ERRU: SOAP Faulti ErrorNotification XTR-is

- Täpsustatud ERRU XTR-i migratsiooni plaani: Hubi SOAP Faulti ErrorNotification'i veakood saadakse kätte ERRU-spetsiifilise XTR-i instantsi lipuga `expose_soap_fault_detail`, XTR-i koodimuudatust ei vaja. Kasutajale nähtavat muudatust ei ole.

## 2026-11-05

### ERRU: plaan Java-vahendaja asendamiseks

- Lisatud plaan (`docs/planning/erru-xml-adapter-xtr-migratsioon.md`), kuidas ERRU Hubiga suhtlev Java-teenus `erru-xml-adapter` asendada eraldi XTR-teenusega. Kasutajale nähtavat muudatust ei ole; plaan kirjeldab etappe, SOAP-profiili võimalust ja järkjärgulist üleminekut.

## 2026-11-04

### ERRU: vastuste kohaletoimetamine Hubile

- Kui ERRU päring lükatakse andmete tõttu tagasi (`InvalidData`), saadab süsteem Hubile veateate koos tagasilükkamise põhjusega, mitte üldise tekstiga „ei õnnestunud vastust koostada“. Nii on Hubi poolelt näha, miks päring ei sobinud.
- ERRU päringutele antavad vastused saadetakse Hubile nüüd kuni 16 samaaegse ühendusega (varem 2). Suure päringute hulga korral ei jää vastused enam järjekorda ootama, kuni Hubi tähtaeg möödub.
- Eduka kohaletoimetamise kohta jääb logisse rida koos kestusega, mille järgi saab Hubi vastuseaega hinnata.
- Logisse jääb nüüd ka see, kui kaua vastus enne saatmist järjekorras ootas, ja nurjunud saatmise juures kasutada olnud aeg. Nii on näha, kas vastus jäi hiljaks meie järjekorra või Hubi aeglase vastuse tõttu.
- Kohaletoimetamise logiridadel on nüüd ka ERRU `workflowId`, meie `technicalId` ja sõnumi tüüp, et rida saaks seostada Hubi rikete nimekirjaga.
- Sama kehtib töötlemise logiridade kohta: vea korral on reas ERRU `workflowId`, `technicalId` ja sõnumi tüüp, mitte ainult sisemine postkasti number.

### TARA tagasisuunamine: `/auth/callback` ja `/auth/tara-callback`

- Pärast TARA sisselogimist töötab nii `/auth/callback` kui ka `/auth/tara-callback`. Keskkonnas, kus TARA kliendil on registreeritud teine tee, määrab selle frontend-konteineri keskkonnamuutuja `TARA_CALLBACK_PATH` (vaikimisi `/auth/callback`). Paigaldusjuhend ja arhitektuuri järjestusdiagrammid (sisselogimine, kodaniku vaade) on uuendatud.

## 2026-10-29

### RSI teade: raskusastme linnukesed ja printvorm

- Mõne RSI teate (nt ERRU testpaketi teated) mitteläbimise põhjuste tabelis jäid raskusastme linnukesed (Väheoluline, Oluline, Ohtlik) tühjaks, sest raskusaste oli salvestatud ERRU nimega (`Minor`, `Major`, `Dangerous`). Teate vaates ja täidetud printvormil on need linnukesed nüüd õigesti märgitud.

## 2026-10-28

### Tekstiväljad: tabulaator ja kaldkriips ei riku enam vormi avamist

- Nime-, aadressi-, registrinumbri- ja märkuseväljad tagastatakse nüüd täpselt sellisena, nagu need sisestati. Varem muutis tabulaator või rea lõpus olev kaldkriips (`\`) vastuse vigaseks ja vorm ei avanenud. Märgid `&`, `<` ja `"` kuvati varem kujul `&amp;`, `&lt;` ja `&quot;`. Nüüd kuvatakse need õigesti.
- Kõik kontrollkaardid (ADR, koondvorm, välisriigi rikkumine, hea maine, töökaitse, sõidu- ja puhkeaeg, tehniline kontroll, tram, katkestus) lükkavad salvestamisel ja kinnitamisel tagasi väljad, mis sisaldavad juhtmärke (nt tabulaator, reavahetus ühe rea väljal) või ületavad andmebaasi pikkusepiiri. Veateade ilmub vastava välja juurde. Märkuseväljadel on reavahetus ja tabulaator lubatud.
- Sõidu- ja puhkeaja vorm kuvab nüüd serveri kontrollveateate välja juures. Varem ei näidanud see vorm salvestamise veast midagi.
- Kontroll on automaatne: CI keelab uue tekstivälja lisamise malli ilma turvalise kodeeringuta ja jooksutab testi töötava andmemapperi vastu.

### Hea maine vorm: imporditud vormi tundmatud kuupäevad

- Vanast süsteemist üle toodud hea maine vormil võivad sünniaeg, tunnistuse väljaandmise kuupäev ning sobimatuse alg- ja lõppkuupäev olla teadmata. Sellist vormi saab salvestada ja kinnitada ilma neid kuupäevi sisestamata. Uutel vormidel jäävad kuupäevad kohustuslikuks ja teadaolevat kuupäeva tühjaks kustutada ei saa.

### Alamvormi leht: „Avalikusta" nupp kinnitatud vormil

- Kui avasid üksiku alamvormi lehe (nt juhi sõidu- ja puhkeaja vorm), mille koondvorm oli veel „Salvestatud", jäi leht muutmisrežiimi ja kinnitatud alamvormil puudus „Avalikusta" nupp. Nupp on nüüd muutmisrežiimis olemas kõigil alamvormitüüpidel (juht, kaasjuht, sõiduk, haagis, ADR, veokatkestus). Koondvormi lehel see juba töötas.

### Arhitektuuridokument: INSERT-only mustri erand

- Dokument „Ruuter, RESQL ja DataMapper arhitektuur" nimetab nüüd INSERT-only mustri erandi. Ainult `archive/` kataloogi arhiveerimismallid võivad teha säilitustähtaja järgset `DELETE`-i ja isikuandmete eemaldamise `UPDATE`-i. Iga erand on nimeliselt loetletud failis `.sql-rule-exemption` ja CI kontrollib seda. Koodi ja käitumist see ei muuda.
### Sõidumeerikuvormi uuesti salvestamine

- Varem salvestatud juhi või kaasjuhi sõidu- ja puhkeaja vormi saab taas salvestada ja kinnitada, ilma et päevade arvu (kontrollitud päevad, tööpäevad, muu tegevuse päevad) väljasid peaks käsitsi muutma. Pärast päringute tüüpide kontrolli sisseviimist lükkas server sellise salvestuse tagasi vastusega 400.

## 2026-10-27

### Päringute sisendi kontroll: tüübid ja audit

- Ruuteri marsruutide päringu väljade tüübid on deklareeritud (id ja versioon, märkeruudud, päevade arvud, lehekülje number ja suurus). Vale tüübiga päring saab 400 vastuse. Tehnovormi (sõiduk, haagis) märkeruudud tulevad nüüd lugemisvastuses tõeväärtustena, mitte tekstina „true".
- Ruuteri auditi (`dsl-lint --audit`) hoiatused on CI-s lukus: uus hoiatus peatab ehituse.

### NCR nimekiri: rikkumisega teated eristuvad ja tegelemist vajavad on esil

- Rikkumisega NCR teated on nimekirjas taas roosa taustaga (see oli varem katki ega kuvatud). Rikkumisega on teade, kui kontrolli tulemus on „Fail" või on olemas raske või väiksem rikkumine. Uues veerus „Kontrolli tulemus" on lisaks punane silt „Rikkumisega" (värvist üksi ei piisa), korras teadetel on „Korras".
- Sissetulevad rikkumisega teated, millega on veel tegemata (staatus saabunud, vaadatud, vastuse mustand või viga), saavad rea vasakule serva punase joone. Vastatud või rikkumise vormile edastatud teated on roosad, aga ilma joonata. Uus filter „Vajab tegelemist". Vaikimisi järjestus toob need read ülemiseks, vanim ees.
- „Kuupäev" on väljamineval teatel saatmise kuupäev ja sissetulevalt teatel saabumise kuupäev (esimene saabumise hetk, mitte saatja päise aeg ega viimane muutmine). Saatmata mustandil on kuupäev tühi. Sama kuupäev on detailvaates. Filtrid on „Kuupäev alates" ja „Kuupäev kuni".

## 2026-10-23

### Demo ERRU registrite mockid on juurutatud pildis

- Demo keskkonnas ei ole CTUD, CGR ja RSI päringute registri mockid enam 404: mockid on Ruuteri image'is ja kaitstud sisemise teenusetokeniga. Token saadetakse ainult täpsele kohalikule mocki aadressile, päris registri (XTR) aadressile mitte. Ruuter ja ruuter-internal image tuleb uuendada koos.
### ERRU detailvaated kompaktsemaks ja NCR kuupäev

- ERRU detailvaadetes (CTUD, RSI, NCR) on väljad nüüd mitmes veerus, silt väärtuse kohal (nagu CGR detailvaates), mitte üks väli rea kohta. Pealkirjad ja tabelid on jätkuvalt täislaiuses. Vaade on oluliselt lühem.
- NCR teadete nimekirjas ja detailvaate „Juhtumi teadete loend" kaardil on kuupäev nüüd alati olemas. Sissetulevatel teadetel ja saatmata mustanditel puudus saatmise aeg, nüüd näidatakse selle asemel kirje loomise aega. Veeru pealkiri on „Kuupäev". Kuupäeva filter ja sorteerimine arvestavad sama väärtust.

### ERRU sissetulevate päringute vead on logis nähtavad

- Kui sissetuleva ERRU päringu töötlus ebaõnnestub (Hubile läheb ErrorNotification) või kordub, ilmub kirje Haldus > X-tee logid vaates, kui valida „Kõik teenused". Teenuse kood on `erru.inbound.<sõnumi tüüp>`, päring on saabunud XML ja „Vaata vastust" näitab tegelikku veapõhjust. Andmebaasi ligipääsu ei ole vaja.
### TEDI disainisüsteemi uuendus ja ühtne tabeli ilme

- TEDI disainisüsteem on uuendatud versioonile 19.1.1. Kõik rakenduse nimekirjatabelid (ERRU päringud ja teated, riskitasemed, X-tee logid, teavituste logi, versioonide tabel jm) kasutavad nüüd TEDI uut tabelikomponenti. Tabelid on selgema päisega, sorteeritavad veerud on päises nuppudena, lehitsemine ja „Kuva korraga" on TEDI standardi järgi.
- „Suund“ veerus on nooleikoon (sissetulev / väljaminev) teksti ees.
- Ülejäänud nimekirjatabelid (kasutajad, kasutajagrupid, klassifikaatorid, auditilogi, vormiotsing, töölaua tabelid, teavituste mallid, ettevõtte kontrollid) on samuti TEDI uue tabelikomponendiga. Töölaual näidatakse koondvormi alamvormid laiendatud rea all kompaktse loeteluna.
- ERRU nimekirjades (CTUD, CGR, RSI, NCR, NU) saab nupuga „Kohanda“ valida, millised veerud on nähtavad, ja päise haaratsiga (⠿) veergude järjekorda lohistada. Staatus, kuupäev, päringu number ning saatnud ja saadetud riik on alati nähtavad. Valik jääb brauseris meelde (kasutaja teises brauseris algab vaikimisi vaatega).
- ERRU nimekirjades on tabeli read tihedamad (TEDI „small" suurus).
- ERRU staatuste värvid järgivad TEDI olekusiltide juhist: salvestatud hall, saatmisel ja saadetud sinine (informatiivne, tegevust ei oota), saabunud oranž (ootab tähelepanu), vastuse mustand ja ebaselge saatmine kollane, vastus saadud / vastatud roheline, viga punane. ERRU nimekirjades on esimesed veerud staatus, (CTUD, CGR, RSI puhul tulemus,) suund ja kuupäev, alles seejärel päringu number. CTUD, CGR ja RSI nimekirjas on staatus ja ühe riigi päringu vastuse tulemus eraldi veergudes („Staatus“ ja „Tulemus“): leid roheline, leiuta hall, ei vastanud punane.

## 2026-10-22

### ERRU päringute staatuste värvid

- Kõigi ERRU päringute ja teadete (CTUD, CGR, RSI, NCR, NU) nimekirjades ja detailvaate päises on staatus nüüd värviline märge, ühtne kõigis moodulites: salvestatud hall, vaata 2026-10-23 uuendust.
- Ühe riigi päringu nimekirjas on vastuse tulemus (nt „Sihtriik ei vastanud õigeaegselt") eraldi väikese märkena staatuse all. Varem oli see staatuse tekstis ja murdus mitmele reale.
- ERRU nimekirjade (CTUD, CGR, RSI, NCR, NU) filtrid on kitsamad (väiksemad väljad, mitu veergu ühel real) ja tabel on tihedam (väiksem rea- ja lahtrikõrgus). Päringu numbri link ei murdu.

### RSI teate saatmine

- „Saada" nupp salvestab nüüd enne saatmist vormi praeguse sisu. Varem saadeti serveris olev salvestatud mustand ja vormil tehtud salvestamata muudatused jäid arvestamata, mistõttu saatmine lõppes veaga „Andmed ei vasta ERRU XML-lepingule".
- „Saada" kontrollib enne saatmist ERRU kohustuslikke välju: VIN, läbisõidumõõdiku näit, juhi eesnimi ja perekonnanimi ning veoettevõtja või omaniku andmed. Puuduvad väljad märgitakse vormil, juhi ja omaniku plokk avatakse. Mustandi salvestamine (nupp „Salvesta") ei nõua neid endiselt.
- VIN peab olema täpselt 17 märki (tähed ja numbrid, ilma I, O ja Q). Vigane VIN lükatakse tagasi juba salvestamisel, mitte alles saatmisel.

### CGR päringu vastuse kuva

- Mainepäringu (CGR) vastuses on riigid nüüd rühmitatud: esimesena **leiuga riigid** (kõik andmeväljad kohe nähtavad, lahti klõpsida pole vaja), seejärel **riigid, kust vastus saadi, kuid leidu ei tuvastatud** (ainult riigi nimi ja kood, kahes tulbas), ja viimasena **riigid, kes ei vastanud või kus tekkis viga** (üks rida põhjusega). Igal riigil on oma „Saada uuesti" nupp, millega saab teha sihipärase päringu just sellesse riiki.
- Riigi nime taga on kahetäheline kood, nt „Austria (AT)". Vastuse kaardi ülaosas on kokkuvõte (leiuga / leiuta / ei vastanud).
- Päringu staatus „Vastus saadud" on lehe päises roheline.
- Päringu päis ja otsingu andmed on kompaktsemad: väljad on mitmes veerus (silt väärtuse kohal), veokorraldusjuhi ja pädevuse tunnistuse otsing on kõrvuti.

### Desktop-teavituse saajad

- Desktop-kanali teavituse (rakenduse kella-ikooni teavituse) näevad nüüd ainult haldusvaates „Postkasti mallide ja vastuvõtjate seaded" valitud saajad. Varem nägid seda lisaks kõik vastava õigusega kasutajad (nt `rsi.read`, `ncr.read`, `nu.read`). Kui liigile ei ole saajaid valitud, teavitust ei looda ja seda ei näe keegi. **Pärast paigaldamist tuleb kõikide desktop-liikide saajad halduses ise määrata.** Juba loodud teavitused jäävad endiselt õiguspõhiselt nähtavaks.
- „Märgi kõik loetuks" arvestab nüüd ka saajana saadud teavitusi.
- Saaja, kellel liigi õigust ei ole, näeb uut teavitust lehe värskendamisel, mitte kohe.
- Migratsioon `20261226100000-notification-recipients-only` (uus veerg `notification.recipients_only`).

### Teavitus sissetulevast tegevusloa kontrolli päringust (CTUD) ja teavituste lingid

- Kui mõni teine riik esitab Eestile tegevusloa kontrolli päringu (CTUD), tekib nüüd teavitus „ERRU tegevusloa kontrolli päring (CTUD)" kõigile `ctud.read` õigusega kasutajatele. Haldusvaates „Postkasti mallide ja vastuvõtjate seaded" saab selle liigi desktop-kanali saajad eraldi määrata. Teavituse „Ava" nupp viib päringu kirjele. Päringule vastatakse endiselt automaatselt, teavituse viga ei sega vastust.
- Sissetuleva NU sobimatusteate teavituse juures puudus „Ava" nupp, nüüd viib see NU teatele.
- Sissetuleva RSI teate teavitus viitas teate ärijuhtumi numbrile, mis lehe aadressina ei sobi. Uued RSI teavitused viivad nüüd õigele RSI teatele. Varem tekkinud RSI teavituste link jääb vigaseks.
### Välisriigi kontrollkaardi loomine NCR teatest

- „Loo välisriigis teostatud autoveoalase kontrolli kontrollkaart" lõppes veaga 500 teadetel, millel ei ole kergemaid rikkumisi (nt kõik MOVEHUB testteated). Kaart luuakse nüüd ka sellistest teadetest.

### Sissetulevate ERRU päringute MTR-otsing

- Sissetulev tegevusloa kontrolli päring (CTUD SearchByLicenceAndVehicle) ei vaja enam veoettevõtja nime. Varem lükkas MTR-i otsing päringu nime puudumise tõttu tagasi (HTTP 400) ja päring lõppes serveri veaga. Nüüd otsitakse tegevusloa numbri ja sõiduki järgi.
- Demo, dev ja prelive keskkonnas puudusid sissetulevate CTUD ja CGR päringute MTR-i aadressi konstandid ja päringud lõppesid veaga. Konstandid lisatakse devops-repos ja osutavad MTR-i mockile.

### Vastus saabunud NCR-ile ja välisriigi kontrollkaardi loomine

- „Saada vastus" saabunud NCR teatele andis vea „Vastust ei saa saata praeguses olekus", kui teatel puudus workflowId (nt testandmetena sisestatud MOVEHUB teated). Nüüd näitab leht täpset põhjust: saabunud teatel puudub workflowId. Olemasolevatele saabunud NCR teadetele lisati puuduvad technicalId ja workflowId ühekordse migratsiooniga, mis on pärast rakendamist koodist eemaldatud.
- NCR teatest välisriigi kontrollkaardi loomine („Loo välisriigis teostatud autoveoalase kontrolli kontrollkaart") lõpeb veaga 500, kui allikteate valik tehti sama sammu sees, kus selle põhjal välju loeti. Valik on nüüd eraldi sammus.
- Tehnokontrolli teate (RSI) saatmine näitas XML-lepingu rikkumise korral („Kontrolli VIN, odomeetri näit, juhi ja omaniku andmed") eksitavat teadet „jääb olekusse Viga". Mustand jääb muudetavaks ja leht näitab nüüd õiget XML-kontrolli teadet.

### Sissetulev CTUD päring ei lõpe enam veateatega

- Sissetulev tegevusloa kontrolli päring (CTUD), mille registrivastuses oli tegevusloa tüüp juba ERRU pikas kirjapildis (nt „Community licence for goods transport"), lõppes veateatega „ServerError". Nüüd võetakse nii pikk kirjapilt kui ka klassifikaatori kood vastu ja päring saab sisulise vastuse.

## 2026-10-21

### NCR ja NU saadetakse ERRU XML-ina

- Väljaminev NCR (kontrolli tulemuse teade ja vastus saabunud NCR-ile) ning NU (sobimatusteade) saadetakse nüüd ERRU 3.5 XML-ina läbi XML-adapteri, varem saadeti JSON. Adapter kontrollib XML-i XSD vastu enne saatmist ja ei lisa puuduvatele andmetele väljamõeldud väärtusi. Öine NCR automaatsaatmine kasutab sama teed.
- Vastus ei tule enam saatmise kutsega. Hub kinnitab teate vastuvõtmist ja teade jääb olekusse „Saadetud". NCR-i vastuvõtukinnitus ning sisuline vastus ja NU liikmesriikide kinnitused saabuvad hiljem. Nende nägemiseks tuleb leht värskendada. Negatiivne NCR kinnitus (Timeout, NotAvailable) viib NCR-i olekusse „Viga" ja saatmist saab korrata.
- Uued olekud „Saatmine pooleli" ja „Saatmise tulemus teadmata". Kui Hubi vastust ei saadud (ühenduse katkemine, aegumine), ei saada süsteem teadet ise uuesti, kuna Hub võis selle siiski vastu võtta. Kontrolli enne uut saatmist integratsioonilogi.
- Kui Hub lükkab teate tagasi, läheb NCR või NCR vastus olekusse „Viga" ja saatmist saab korrata. NU jääb olekusse „Viga" ja uue saatmise asemel tuleb koostada uus sobimatusteade, nagu varem.
- Andmed, mis ei vasta XML-lepingule, ei lähe teele ja mustand jääb muudetavaks. Näiteks NCR vastus ilma sõidukite arvu, tegevusloa staatuse või täieliku aadressita (kui ettevõte leiti) või NU veokorraldaja ilma sünniajata. Leht näitab sellest eraldi veateadet.
- Öine NCR automaatsaatmine lisab logisse tulemuse „sent" (varem „acknowledged") ja uue tulemuse „send_unknown".
- Uued sisemised päringud `POST /erru/nu/inbound-ack` ja `POST /erru/ncr/inbound-ack` (ainult Ruuter.internal) ning migratsioon `20261223100000-ncr-nu-outbound-xml`. `nu_finish_send` on asendatud funktsioonidega `nu_mark_dispatch` ja `nu_apply_ack`. Paigaldusjuhis on administraatori juhendi peatükis „NCR ja NU XML-saatmise paigaldamine".
- Kasutamata konstandid `ERRU_NCR_ENDPOINT`, `ERRU_NU_ENDPOINT`, `ERRU_NCR_RESPONSE_ENDPOINT` ja `ERRU_RSI_ENDPOINT` ning nende Ruuteri mock-voogude kood on eemaldatud.

### Mainepäringud (CGR) ja tegevusloa kontrolli päringud (CTUD) saadetakse ERRU XML-ina

- Väljaminev mainepäring ja tegevusloa kontrolli päring saadetakse nüüd ERRU 3.5 XML-ina läbi XML-adapteri, varem saadeti JSON. Adapter kontrollib XML-i XSD vastu enne saatmist ning ei lisa puuduvatele andmetele väljamõeldud väärtusi.
- Vastus ei tule enam saatmise kutsega. Hub kinnitab päringu vastuvõtmist ja päring jääb olekusse „Päring saadetud". Riigi vastus saabub hiljem: mainepäringu puhul igalt liikmesriigilt eraldi sõnumina, tegevusloa kontrolli puhul sihtriigilt. Vastuse nägemiseks tuleb leht värskendada. Esimese vastuse saabudes läheb päring olekusse „Vastus saadud". Mainepäringu puhul täienevad vastused liikmesriikide kaupa.
- Uued olekud: „Saatmine pooleli" ja „Saatmise tulemus teadmata". Kui Hubi vastust ei saadud (ühenduse katkemine, aegumine), ei saada süsteem päringut ise uuesti, kuna Hub võis selle siiski vastu võtta. Kontrolli enne uut saatmist integratsioonilogi.
- Kui Hub lükkab päringu tagasi, läheb see olekusse „Viga" ja saatmist saab korrata, nagu varem.
- Andmed, mis ei vasta XML-lepingule, ei lähe teele ja päring jääb muudetavaks. Näiteks tegevusloa kontrolli sõiduk ilma registreerimisriigita, vähem kui kaks otsingukriteeriumi või mainepäring ilma sünniajata. Leht näitab sellest eraldi veateadet.
- Mainepäringu riigipõhine „Saada uuesti" jääb. Uus vastus asendab ainult selle riigi kirje, teiste riikide vastused ja päringu töövoo number (workflowId) jäävad samaks. Uuestisaatmine on nüüd võimalik ka olekus „Vastus saadud".
- Kui vastuses on mitu veokorraldajat või veoettevõtjat, salvestatakse esimene senises kohas ja ülejäänud eraldi väljale, neid ei jäeta ära. Lehel kuvatakse praegu ainult esimest.
- Uus tabel `erru.xml_outbound_dispatch` (saadetud XML ja Hubi HTTP-staatus), uued sisemised päringud `POST /erru/cgr/inbound-response` ja `POST /erru/ctud/inbound-response` (ainult Ruuter.internal) ning migratsioon `20261222100000-cgr-ctud-outbound-xml`. Paigaldusjuhis on administraatori juhendi peatükis „CGR ja CTUD XML-saatmise paigaldamine".
- Kasutamata konstandid `ERRU_CGR_ENDPOINT` ja `ERRU_CTUD_ENDPOINT` on eemaldatud.

## 2026-10-20

### E-toimiku otsuse öine sünkroon: paragrahv ja otsuse kuupäev, välismaalased

- Kontrollvormi plokis „Andmevahetuskihi päringuga sisestatavad andmed (X-tee)" kirjutab öine sünkroon väljale „Jõustunud otsus" nüüd kujul „KarS § 100 lg 2, otsuse kuupäev 07.02.2025" (paragrahv + otsuse kuupäev). Varem sattus sinna e-toimiku klassifikaatori toorkood. Väli „Menetluse lõpetamise alus" jäetakse sünkroonist täitmata.
- Otsus loetakse olemasolevaks, kui süüdistuspunktil on lahend ja lahendi kuupäev. Tühjad (xsi:nil) väärtused ei loe enam täidetuks, varem läksid ka lahtised punktid läbi.
- Välismaalased (isikukoodita juhid ja meeskonnaliikmed) jõuavad nüüd samuti sünkrooni: neid otsitakse eesnime, perekonnanime ja sünniajaga. Eestlast otsitakse esmalt isikukoodiga ja, kui otsust ei leita ning nimi ja sünniaeg on olemas, teist korda nime ja sünniajaga.
- Kehtib kõigil viiel öisel sünkroonil: autojuht ja meeskonnaliige, TRAM-kaart, sõiduki ja haagise tehnokontroll, Tööinspektsioon (viimasel ainult isikukoodiga). TRAM-kaart avalikustatakse automaatselt niipea, kui lahend on olemas, mitte alles sulgemise järel.
- Uus sisemine päring `POST /etoimik/lookup-decision` (ainult Ruuter.internal).

### E-toimiku öise sünkroonimise X-tee logi näitab täisvastust

- Kui e-toimik tagastas öise sünkroonimise päringule tühja vastuse, kirjutas süsteem X-tee logisse ainult sõna `null`. Nüüd salvestatakse kogu saadud vastus, nagu vormi pealt käsitsi tehtud päringu puhul. Kõik viis sünkroonimist (Tööinspektsioon, SP juht, SP meeskonnaliige, tehnokontroll, TRAM). Otsuste käitumine ei muutu.
- Need e-toimiku sünkroonimised käivituvad nüüd iga 3 tunni tagant (00, 03, 06 ... 21, minutiga :00-:08), varem iga tunni tagant.

### X-tee logides kuvatakse kontrollvormi number

- Haldus > E-toimiku X-tee logid (ka vaates „Kõik teenused") näitab vormi tüübi kõrval eraldi veerus „Vormi number" vormi numbrit kujul `sp-AAAA-NNNNN/V` (vormi viimane versioon). Link vormile jääb samaks.
- Meeskonnaliikme SP-vormi kirjed lingitakse nüüd samuti vormile.

### Em-dashid eemaldatud DSL-ist

- Ruuter-, Resql-, CronManager- ja XTR-failide kommentaarides ja kirjeldustes on em-dash (—) asendatud sidekriipsuga. Käitumine ei muutu. Liquibase'i migratsioone ei puututud, sest rakendatud changeset'ide sisu muutmine rikuks kontrollsumma.

### Vedaja teavitamine ka kinnitatud ja avalikustatud vormil

- Kinnitatud ja avalikustatud sõidu- ja puhkeaja (juht, meeskonnaliige), TRAM-kaardi ning sõiduki ja haagise tehnovormi muutmisrežiimis (nupp „Muuda") on nupp „Teavita vedajat rikkumisest". Varem sai vedaja teavitust tellida ainult kinnitamisel linnukesega.
- Avalikustatud vormil saadetakse teavitus kohe, kinnitatud vormil avalikustamisel. Teavitus läheb teele ainult MSI, VSI või SI rikkumise korral; kui teavitust ei saadetud, näitab leht selle põhjuse. Nupp on nähtav kasutajale, kellel on vormitüübi kirjutusõigus (või administraatorile).
- Uus päring `POST /v1/control-forms/carrier-notification/edit/request`.

### E-toimikust saadud otsust automaatika enam üle ei kirjuta

- Kui sõidu- ja puhkeaja (juht, kaasjuht), TRAM-i, tehnokontrolli (sõiduk, haagis) või Tööinspektsiooni vormile on e-toimikust öise sünkroonimisega kord otsus (jõustunud otsus ja menetluse lõpetamise alus) tulnud, ei puutu sünkroonimine seda vormi enam. Varem kaitses ainult kontroll „otsus on tühi", nii et käsitsi tühjendatud otsuse võis sünkroonimine uuesti täita.
- Valesid andmeid saab edasi parandada õigusega `control_form.punishment_register` või administraator (`control_form.edit_locked`).

### E-toimiku päringukaart on kõigil koondvormi alamvormide lehtedel

- Kaart „E-toimiku kvalifikatsiooni kontroll" ehk nupp „Päri e-toimikust" oli varem ainult tehnokontrolli ja TRAM-kaardi lehel. Nüüd on see kõigil vormidel, kus toimub e-toimikuga andmevahetus: autojuht, kaasjuht, sõiduk ja haagis, ADR, TRAM-kaart ja Tööinspektsiooni kontrollkaart. Kaart on nähtav kasutajale, kellel on õigus `control_form.punishment_register`, ja e-toimikust tulnud otsus seda ei peida.

## 2026-10-19

### Resql 0.5.1-alpha ja teenustevaheline Bearer-token

- Andmebaasikiht (Resql) uuendati versioonile 0.5.1-alpha (varem 0.3.0-alpha). Kasutajale muutust ei ole.
- Resql nõuab nüüd igalt kutsel päist `Authorization: Bearer <token>`; kõik Ruuteri DSL-id saadavad selle. **Deploy eeldab uut saladust `RESQL_INTER_SERVICE_TOKEN`:** konstant `constants.ini`-s (Ruuter ja ruuter-internal), sama väärtusega env-muutuja `resql-ljvis` konteineris ning `security.inter_service_token_env` chart'i `resql.yaml`-is. Ilma selleta Resql ei käivitu. Vt admin juhend 12.
- CI-s kontrollib `scripts/check-resql-bearer.py`, et iga Resql-kutse saadab tokeni ja token ei lähe mujale. Skript tunneb ka URL-e, kus Resqli konstant on `${...}` avaldise sees.
- **Väljalaskejärjekord:** (1) token SSM-i ja `constants.ini`-sse, (2) `ruuter` ja `ruuter-internal` restart (Resql 0.3 ignoreerib tundmatut päist, seega token ei riku midagi), (3) Resql 0.5.1 image ja devops'i chart'i lüliti `interServiceTokenGate: true` **samas väljalaskes**. Resql 0.5.1 ei käivitu ilma `security.inter_service_token_env`-ita ja 0.3 lükkab selle võtme tagasi.
### Kustutatud vormide arhiveerimine töötab automaatselt

- Kustutatud kontrollvormid teisaldatakse iga kahe tunni tagant eraldi arhiivibaasi; töötabelid jäävad väiksemaks ja kiiremaks. Kustutatud vormi **versiooniajalugu jääb endiselt nähtavaks** — süsteem loeb selle vajadusel arhiivist.

### Manuaalse käivituse tulemusteade näitab arvestatud ja õnnestunud kirjete arvu

- Haldus → E-toimiku X-tee logid → **Manuaalne käivitamine**: tulemusteade näitab nüüd lisaks ebaõnnestunute arvule ka seda, mitu kirjet töö arvestas (valis töötlemiseks) ja mitu õnnestus, nt „Arvestati 25, õnnestus 23, ebaõnnestus 2". See kehtib riskiskooride ümberarvutusele ja kõigile e-toimiku sünkroonimistele.
- Käivituse auditisündmuse kirjeldus sisaldab samu arve.

## 2026-10-17

### E-toimiku öine uuendus versioonide ajaloos

- Kui e-toimiku öine sünkroon uuendab või avalikustab vormi (TRAM-kaart, autojuht, meeskonnaliige, sõiduk, haagis), kuvatakse vormi versioonide tabelis salvestajana **„eToimik öine uuendus"** (varem „e-toimik", „LJVIS-CRON" või „system").
- Parandatud viga, kus automaatse avalikustaja nimi jäi sõiduki, haagise, ADR-i, autojuhi, meeskonnaliikme, koondvormi ja teiste vormide versioonide tabelis tühjaks (kuvati ainult tavakasutaja nimi).

### Grupi juht: prefektuuri alluvate vormide nägemine

- Lisandus õigus `control_form.view_unit` („Grupi juht"). Selle õigusega kasutaja näeb oma asutuse ja oma struktuuriüksuse (PPA puhul prefektuuri) kasutajate loodud vorme: otsingu nimekirjas, vormi avamisel ja töölaual uue valikuga „Minu prefektuuri vormid". Vormid on nähtavad igas staatuses, tüübi lugemisõigus (`*_form.read`) peab samuti olemas olema.
- Muutmine käib vormide enda õigustega: salvestatud vormi saab muuta `*_form.write` õigusega, kinnitatud ja avalikustatud vormi `control_form.edit_locked` õigusega. Uus õigus muutmisvõimalust juurde ei anna.
- Õigus tuleb Haldus → Kasutajagrupid vaates omistada „Grupi juhi" grupile. Kasutajal peab olema struktuuriüksus määratud, muidu ei näe ta alluvate vorme.

### Haldusmenetluse andmeplokk Transpordiameti ja Kliimaministeeriumi ametnikule

- Plokk „Haldusmenetlus seoses raskete autoveoalaste rikkumistega" on nähtav ja täidetav **Transpordiameti (TRAM) ja Kliimaministeeriumi (KLIM) ametnikule** ning süsteemi- ja asutuse administraatorile (ka PPA asutuse administraator näeb plokki PPA vormidel). PPA tavaametnik seda ei näe.
- Varem oli plokk olemas ainult välisriigi rikkumise kontrollkaardil ja nähtav ainult administraatorile, seega ei näinud Transpordiameti ametnik seda demos. Nüüd on plokk ka PPA andmevormidel (juht, meeskonnaliige, sõiduk, haagis, ADR; veo katkestamise otsusel plokki ei ole) ja Transpordiameti kontrollkaardil.
- PPA andmevormidel ja TRAM-kaardil salvestatakse plokk eraldi nupuga „Uuenda haldusmenetluse andmeid". Andmed on vormi enda tabelis (samad veerud mis VR-il); salvestus loob vormist uue versiooni (kinnitatud ja avalikustatud vormil suureneb versiooninumber), vana versioon jääb ajalukku. Plokk ilmub pärast vormi esmast salvestamist.
- Pärast haldusmenetluse andmete salvestamist uueneb vormi versioonide tabel kohe. Vaatamisrežiimis laetakse leht uuesti, et päis näitaks uut versiooni; muutmisrežiimis lehte ei laeta, et pooleli oleva vormi muudatused ei kaoks.
- Andmehaldusele ja BI-le (Tableau) lisandus vaade `tableau.administrative_procedure`: haldusmenetluse andmed ühtse kujuga, üks rida per vorm (VR, PPA andmevormid, TRAM-kaart), kehtiv seis, liidetav `tableau.form_overview`-ga. Vormiotsingu allalaadimisel (xlsx/csv) on haldusmenetluse väljad nüüd kõigil nendel vormidel kaasas.
## 2026-10-19

### Riskitase uueneb ka avalikustatud vormi muutmisel

- Avalikustatud kontrollvormi muutmine ja salvestamine arvutab ettevõtte riskitaseme kohe ümber. Varem uuenes riskitase ainult avalikustamisel, kustutamisel, käsitsi käivitamisel või öise töö käigus. Näiteks jäi lehel „Riskitasemed" vana väärtus (40), kuni käsitsi ümberarvutus andis õige (50).
- Muudatus kehtib kõigis vormitüüpides, mis riskitaset mõjutavad: koondvorm, sõidu- ja puhkeaja alamvormid (juht, meeskonnaliige), sõiduki ja haagise tehnokontroll, ADR-kontroll, välisriigi rikkumise vorm, TRAM-i kontrollkaart ja Tööinspektsiooni kontrollkaart.
- Mustandi (salvestatud) vormi salvestamine riskitaset ei muuda.
### Jõustunud otsuse ja menetluse lõpetamise aluse parandamine avalikustatud kaardil

- Avalikustatud sõidu- ja puhkeaja kontrollkaardil (autojuht) olid väljad „Jõustunud otsus“ ja „Menetluse lõpetamise alus“ muutmisel alati hallid. Nüüd saab neid välju muuta administraator (õigus `control_form.edit_locked`), et parandada e-toimikus olevat viga.
- Sama kehtib kaasjuhi (teammate) kaardil. Kinnitatud ja avalikustatud kaardil saavad neid välju muuta kasutajad, kellel on õigus `control_form.punishment_register`, ja administraator. Teised kasutajad, näiteks politsei, ei saa neid välju muuta ning näevad tehtud parandust. Piirang kehtib ka serveris.
- Õiguse `control_form.punishment_register` nimetus klassifikaatoris on nüüd „eToimikuga seonduva ülekirjutamise õigus“.

### Riskitaseme arvutus tunneb ära „Korras" tulemusega mitterakendatud kontrollid

- SP-alamvorm, kus sõidu- ja puhkeaja nõudeid ei rakendatud või ei kontrollitud ja tulemus on „Korras", jäetakse riskitaseme arvutusest välja, nagu on kokku lepitud. Varem see reegel ei rakendunud (arvutus ootas vana koodi `KORRAS`, vormid salvestavad `ok`), nii et selline kontroll läks 0 punktiga kontrollide arvu ja langetas riskitaset.

### Massi ja mõõtmete rikkumised lähevad riskitaseme arvutusse

- Sõidu- ja puhkeaja alamvormi „Massi ja mõõtmete" rikkumised (nt VSI843) loetakse nüüd riskitaseme arvutuses. Varem need arvesse ei läinud ja riskitase oli seetõttu liiga madal.

## 2026-10-16

### E-toimiku alamsüsteem ja teenuse versioon XTR-i vaikeväärtusena

- e-toimiku päringu X-tee alamsüsteemi kood (`etoimik`) ja teenuse versioon (`v6`) on nüüd XTR-i teenuse määratluses vaikeväärtused. Ruuter ei saada neid enam `constants.ini` kaudu. Varem jäi puuduva konstandi korral päringusse kohatäitja `[#ETOIMIK_SUBSYSTEM_CODE]` ja turvaserver vastas `server.clientproxy.unknown_member`.
- Ee-dev liivakasti alamsüsteem on `etoimik-arendus`. Sinna tuleb väärtus XTR-ile eraldi kaasa anda, kuni XTR-il pole keskkonnapõhist konfiguratsiooni.

### E-toimiku otsuste sünkroonimine iga tunni tagant

- Jõustunud otsuste kontroll e-toimikus käivitub nüüd **iga tunni tagant** (varem iga 10 minuti tagant), et X-tee koormus oleks väiksem. Otsus ilmub vormile seega kuni ~1 tunniga pärast jõustumist.
- Viis sünkroonimist jäävad tunni sees omavahel nihutatuks (:00, :02, :04, :06, :08). Haldus → E-toimiku X-tee logid lehe manuaalne käivitamine toimib endiselt.

### Brauseri vahekaardi ikoon

- Brauseri aadressiriba ja vahekaardi ikoon (favicon) on KeMIT logo asemel Eesti riigivapp (Kliimaministeeriumi logo vapp).

### E-toimiku XML-vastuste lugemine

- XTR loeb nüüd standardseid XML-olemeid (`&quot;`, `&apos;`, `&amp;`, `&lt;`, `&gt;`) sisaldavaid SOAP-vastuseid. Varem katkestas parser vastuse lugemise veaga `upstream_xml_parse_error`.
- Otsuse teksti tühikud säilivad. Kohandatud XML-olemite kaitse jääb rakendatuks.


### REPM ERRU asutusevalikutes

- ERRU pädevate asutuste klassifikaatorisse lisatakse Regionaal- ja Põllumajandusministeerium koodiga `EE-REPM`. Väärtus on kehtiv ja vormipiiranguta. Asutuste kataloogis jääb asutuse koodiks `REPM`.

### Uus asutus: Regionaal- ja Põllumajandusministeerium

- Asutuste nimekirja on lisatud **Regionaal- ja Põllumajandusministeerium** (kood `REPM`). Asutus ilmub nimekirja pärast uuenduse paigaldamist ja seda saab kasutajatele ning gruppidele määrata.

### Riskiskoori öine ümberarvutus leiab ka ettevõtted, kellel skoori veel pole

- Ettevõtja, kelle avalikustatud kontrollid (nt välisriigi rikkumise vorm) olid vanemad kui 3 päeva ja kellel polnud veel riskiskoori kirjet, jäi riskitasemele „Kontrollimata" ja kontrollide arvule 0. Öine ümberarvutus valis ainult värskelt avalikustatud või 2-aasta piirile lähenevad kontrollid ega leidnud neid üles.
- Nüüd arvutab öine töö riskiskoori ka kõigile Eesti ettevõtjatele, kellel on viimase 2 aasta jooksul avalikustatud kontroll, aga skoori kirjet veel pole. Pärast esimest arvutust ettevõtja sellest valikust välja langeb. Mõju ilmneb järgmisel öösel kell 03:00.
- Haldus → E-toimiku X-tee logid lehele on lisatud jaotis **„Manuaalne käivitamine"**, kust saab käsitsi käivitada riskiskooride ümberarvutuse ja kõik e-toimiku otsuste sünkroonimised (tööinspektsioon, TRAM kontrollkaart, autojuhi ja meeskonnaliikme sõidu- ja puhkeaeg, tehniline kontroll). Jaotis on nähtav neile, kellel on X-tee logide vaatamise õigus (`xroad.log.read`). Töö jookseb lõpuni enne tulemuse ilmumist; valmimisel ilmub teade ebaõnnestunute arvuga. Iga käivitus logitakse auditisse.
### E-toimiku otsuste sünkroonimine iga 10 minuti tagant

- Jõustunud otsuste kontroll e-toimikus (tööinspektsiooni, TRAM kontrollkaardi, sõiduki ja haagise tehnovormi ning autojuhi ja meeskonnaliikme sõidu- ja puhkeaja vormid) käivitub nüüd iga 10 minuti tagant, varem kord öösel. Otsus ilmub vormile seega kuni ~10 minutiga pärast jõustumist.
- Viis sünkroonimist on omavahel nihutatud 2 minutiga (:00, :02, :04, :06, :08), et X-tee päringud ei kattuks.

### Mootorsõiduki/haagise tehnoülevaatuse alamvormi andmed ja failid tagastasid "Puuduvad õigused"

- Kasutaja, kellel oli õigus koondvormi või selle autojuhi/meeskonnaliikme
  alamvormi lugeda, sai siiski 403 vea, kui üritas vaadata sellesse
  koondvormi kuuluva mootorsõiduki või haagise tehnoülevaatuse alamvormi
  andmeid või faile — need nõudsid eraldi, kitsamat õiguskoodi, mida
  admin-liideses on lihtne märkamata jätta. Lisati võimalus pääseda
  tehnoülevaatuse alamvormile ligi ka koondvormi/autojuhi/meeskonnaliikme
  lugemisõigusega.
- Ühtlustati ka välisriigi rikkumise vormi ja Transpordiameti kontrollkaardi
  lugemisõiguste kontroll teiste vormitüüpidega: administraatori üldine
  "vaata avaldamata vorme" õigus (`control_form.view_unpublished`) andis
  varem ligipääsu kõigile vormitüüpidele peale nende kahe.

## 2026-10-15

### Postkasti mallide ja teavituse saajate halduse täiendused

- Teavituse saajad (desktop-kanali kasutajate nimed või postkasti vaikimisi e-post) on nüüd näha juba koondtabelis, ilma et peaks konkreetset rida avama.
- Desktop-kanali saajate loendis näidatakse varasema isikukoodi asemel kasutaja nime.
- Saaja lisamise otsing käivitub nüüd iseseisvalt sisestamise ajal (varem tuli otsimiseks vajutada Enter või otsinguikooni).
- Parandatud viga, kus täisnime (eesnimi + perekonnanimi) sisestamisel kasutajaotsing ei leidnud midagi, kuigi kasutaja oli olemas — otsing vastendas varem kogu sisestuse ühe veeru vastu korraga, mitte eraldi ees- ja perekonnanimele.
- Parandatud eraldiseisev viga, kus desktop-kanali saajate nimed ei kuvanud kunagi (ei koondtabelis ega vormi uuesti avamisel) — nimede lahendamise päring tagastas väiketähtedega väljanimed (`firstname` mitte `firstName`), mistõttu veebirakendus ei suutnud neid ära tunda.

### Desktop-teavitus ka avalikustatud vormi muutmisel-salvestamisel

- Sõiduki ja haagise tehnovormil, autojuhi ja meeskonnaliikme sõidu- ja puhkeaja vormil ning TRAM kontrollkaardil tekkis desktop-teavitus (raske rikkumine, sõidukeeld, erakorraline ülevaatus, kaalu/mõõtmete rikkumine) seni ainult esimesel avalikustamisel. Kui avalikustatud vormi hiljem täpsustati ja uuesti salvestati, teavitust ei tekkinud. Nüüd tekib teavitus ka sel juhul, kui tingimus (nt raske rikkumine) on uuesti täidetud.
- **Parandus:** sõiduki ja haagise tehnovormi avalikustamine ei tekitanud erakorralise ülevaatuse, veose kinnituse ega sõidukeelu teavitust **ka esimesel avalikustamisel** — viga andmetüübis (vormi/koondvormi võti ja versioon saadeti teavituste teenusele numbrina, teenus ootas stringi), mistõttu teavitus jäi vaikimisi ebaõnnestuma. Nüüd luuakse teavitus mõlemal juhul korrektselt.

### XTR SOAP dokumentatsiooni parandus

- `docs/xtee/` juhendid täpsustatud: X-tee kaudu saabunud tööinspektsiooni kontrollvorm läheb kohe **kinnitatud** olekusse, mitte „salvestatud" olekusse (varem oli „Veel lahtine" sektsioonis esitatud lahendamata äriotsusena, kuigi ülejäänud dokumentatsioon juba kirjeldas tegelikku käitumist).
- Terminoloogia ühtlustatud: läbivalt kasutusel "kontrollvorm" (varem segamini "akt"/"kontrollakt").
- `docs/xtee/10-xtr-uhendamine.md` sünkroonitud tootmisjuhisega: `public_base_url` näidis vahetatud dummy-väärtuse vastu (varem oli näites päris dev-hostinimi), lisatud selgitus, miks WSDL-i `soap:address` ei tohi näidata tegelikku infrastruktuuri aadressi.
- ASD-STE100 vaimus keeleline korrastus (AGENTS.md juhised): "Docker pilt" asendatud terminiga "image", passiivsed laused toimingulisteks käskudeks eeltingimusega, lühend "AJ" laiendatud esimesel kasutusel, topeltsalgatusega/vastuolulised laused lihtsustatud.
### XTR SOAP ühendamise juhend täpsustatud

- `docs/xtee/10-xtr-uhendamine.md`: sama dummy `public_base_url` parandus, mis 13.10.2026 tehti `09-xtr-soap.md`-le, nüüd ka ühendamise lühijuhendis — näide ja kontrollnimekiri ei soovita enam keskkonna tegelikku hostinime WSDL-i kirja panna. Rakenduse käitumist ei muudeta.

### Sõidu- ja puhkeaja vormid: päevade arvud kuni kahekohalised

- Autojuhi ja meeskonnaliikme sõidu- ja puhkeaja kontrollvormil (ning trammi kontrollkaardil, mis kasutab samu välju) saab väljadele „Kontrollitud päevade arv", „Tööpäevade arv" ja „Muu tegevuse päevade arv" sisestada kuni kaks numbrit (0–99). Varem lubati kolm.
### Vormi vaate kerimine pärast salvestamist ja kinnitamist

- „Salvesta" vigadeta: vaade liigub vormi algusesse. Tram-kontrollkaardil keriti seni üles juba nupuvajutusel (ka vigade korral), nüüd alles õnnestunud salvestamise järel.
- „Salvesta" või „Kinnita" vigadega: vaade liigub esimese veaga välja juurde (seni ainult „Salvesta" puhul). Kehtib kontrollvormidel ja ERRU vormidel.
- „Kinnita" vigadeta: vaade jääb alla ja ilmunud „Avalikusta" nupp keritakse nähtavale, et saaks kohe avalikustada.

### Valitud rikkumisega plokk on alati avatud

- Sõidu- ja puhkeaja (SP) vormil on rikkumiste plokid („Dokumendi või õiguse kontroll", „Sõidu- ja puhkeaja nõuete kontroll", Rooma I, lähetamise nõuded, massi ja mõõtmete / ATP plokk) avatud, kui neis on mõni rikkumine valitud — ka vormi avamisel ja vaatevaates. Valitud rikkumisega plokki ei saa kokku lükata.
- Sama kehtib välisriigi rikkumise kontrollkaardi ELi rikkumiste plokile.
- Ilma valitud rikkumiseta plokid avanevad ja sulguvad nagu varem.

### CronManager 0.2.4-alpha: SSRF-kaitse tagasi sees

- Ajastatud tööde teenus uuendati versioonile 0.2.4-alpha. Privaatvõrgu kaitse (`block_private_networks`) on jälle sisse lülitatud; erandina on lubatud ainult `ruuter-internal`, mida kõik tööd kutsuvad (`allowed_private_hosts`). Pilve metaandmete aadressid on keelatud ka sellele hostile.
- Teenus käivitub nüüd ka rangema keskkonnaseadistusega (`APP_ENV=test`/`production`); varem pidi kõikjal olema `APP_ENV=dev`. Tööde ajakavad ja käitumine ei muutu.

### CronManager 0.2.3-alpha

- Ajastatud tööde teenus uuendati versioonilt 0.1.4-alpha versioonile 0.2.3-alpha. Tööde ajakavad ja käitumine ei muutu.
- Tööde nimekiri (`/jobs`) ja hetkel töötavate tööde vaade (`/running`) nõuavad nüüd admin-tokenit; varem olid need autentimata loetavad.
- Teenus lõpetab seiskamisel (`docker stop`, pod'i väljatõstmine) pooleli olevad päringud enne sulgumist.

## 2026-10-14

### Arhiveeritud vormide isikuga seose eemaldamine (ADR-014, LJVIS2-51)

- Kohe pärast seda, kui kontrollvorm on jõudnud arhiivbaasi ja on töö-baasist kinnitatult kustutatud, asendatakse arhiveeritud kirje nimi, isikukood, sünniaeg ja sünnikoht (nt isikukood „38002025213" → „38001010000", sünniaeg 02.02.1865 → 01.01.1860, sünnikoht „Tallinn, Eesti" → „Eesti"). Vormi loonud ametniku andmed jäävad puutumata.
- Juhitav uue `anonymize` lülitiga (vaikimisi sees) mõlemal arhiveerimise cron-tööl, samamoodi nagu olemasolevad `enabled`/`purge`/`dryRun` lülitid; vt admin-juhend „Arhiveerimine" §12.
- Tagasiulatuvalt varem arhiveeritud kirjeid ei puudutata.

### Kiiremad loendid ja klassifikaatorite laadimine (DataMapperi läbisõidud eemaldatud)

- 25 lugemisteenust (klassifikaatorid ja nende väärtused, kasutajad, kasutajagrupid, riskiskoorid, ERRU CTUD/CGR/RSI/NCR/NU loendid ja vaated, hea maine ja tööinspektsiooni vormid, koondvormi alamvormide loendid) tagastavad andmebaasi vastuse otse, ilma andmete vahepealse ümberkirjutamiseta. Klassifikaatorite täiskomplekti laadimine võtab serveris ligikaudu poole vähem aega.
- Erimärgid kuvatakse nüüd õigesti: nt klassifikaatori väärtus „Märgi „parvlaev/rong" ebaõige …" ja ettevõtte nimi „K's Merchandise" näitasid varem `&quot;` / `&#x27;` jääke.
- Klassifikaatori väärtuse muutmisel ei kirjutata erimärke enam topelt-kodeerituna tagasi.

### Klassifikaatorite brauseripuhver (ETag)

- Klassifikaatorite täisnimekirjad (`/v1/classifier-values`, `/v1/citizen/classifier-values`, `/v1/classifiers/bundle`) saadavad `ETag` ja `Cache-Control: private, no-cache` päise. Kui klassifikaatorid pole vahepeal muutunud, vastab server korduval laadimisel (lehe värskendus, uus vaheleht) `304 Not Modified` ja brauser kasutab oma koopiat. Muutunud klassifikaatorid, väärtused või vormipiirangud ja uus kuupäev (kehtivus) muudavad ETag-i ning siis laaditakse andmed uuesti.
### Klassifikaatorite laadimine kiiremaks („Muu tee" otsing serverist)

- Muude riigiteede loetelu (klassifikaator `ROAD_OTHER`, 3 209 teed) ei laadita enam koos teiste klassifikaatoritega (`/v1/classifier-values`, `/v1/classifiers/bundle`). Loetelu kahekordistas iga seansi klassifikaatorilaadimise mahtu ja oli jõudlustestides lugemise p95 ~3x aeglustumise peamine põhjus.
- Koondvormi „Muu tee" tee numbri otsing küsib tee nime nüüd serverist ühe tee kaupa (`GET /v1/roads/other?number=<nr>`, ainult kehtiv kirje) pärast trükkimise lõppu. Kasutaja jaoks käitumine ei muutu: vaste korral täidetakse tee nimetus, vasteta numbri korral kuvatakse mitteblokeeriv teade ja nime saab käsitsi sisestada.
- Haldusvaates on `ROAD_OTHER` väärtused endiselt nähtavad ja muudetavad (klassifikaatori väärtuste lehekülgedega loend).

### XTR SOAP juhend lisatud dokumentatsiooni sisukorda

- `docs/xtee/09-xtr-soap.md` on nüüd `docs/SUMMARY.md` kaudu leitav ("Integratsioonid ja spetsifikatsioonid" sektsioon). Leht on käsitsi avaldatud ka Confluence'i ("LJVIS2 · XTR: SOAP mõlemas suunas", lehe 346494942 all).

### XTR SOAP tootmisse paigalduse juhend täpsustatud

- `docs/xtee/09-xtr-soap.md`: tootmise `xtr.yaml` näites on `inbound.public_base_url` nüüd dummy-väärtus (`http://example.org/xroad-endpoint`), koos selgitusega, miks WSDL-i `soap:address` ei tohi näidata keskkonna tegelikku hostinime. Rakenduse käitumist ei muudeta — XTR SOAP vastuvõtt ei ole veel üheski keskkonnas juurutatud.

### Jõudlustestide testvormide öine koristus (ajutine)

- CronManageri töö `cleanup_perf_test_forms` märgib iga päev kell 00:00 kustutatuks koondvormid, mille registrinumber algab `PERF` ja mille viimase versiooni lõi jõudlustestide testkasutaja. Kustutamine on tavaline append-only kustutusmärge; ajalugu ja audit jäävad alles. Teisi vorme töö ei puuduta.
- Jõudlustestide k6 skripti otsingupäring on parandatud; tulemused: `docs/testimine/`.

## 2026-10-09

### Tööinspektsiooni rikkumiskoodide X-tee vastendus

- Tööinspektsiooni kontrollvormi rikkumiste klassifikaatoris said varem ühise koodi (nt „E4") alla peidetud raskusastmed (SI/VSI) nüüd oma eraldi koodi (nt „E5", „E6"), vastavalt Tööinspektsiooni enda numeratsioonile.
- X-tee teenused `RegisterJobInspection_v2` ja `_v3` vastendavad nüüd sisse tuleva rikkumiskoodi (`rikkumiste_arv[].rikkumise_kood`) meie klassifikaatori kirjega enne kontrollvormi salvestamist, nii et vormi rikkumiste sektsioon kuvab andmed korrektselt; tundmatu rikkumiskood lükatakse tagasi (`400 UNKNOWN_VIOLATION_CODE`). V1 (vana fikseeritud nimega rikkumiste struktuur) jääb muutumatuks.

## 2026-10-08

### Avalikustatud välisriigi kontrollkaardil märgitud teavitus saadetakse salvestamisel

- Kui avalikustatud välisriigi kontrollkaardil märgitakse hiljem „Edasta teavitus tööinspektorile“ või „Teavita vedajat rikkumisest“ ja kaart salvestatakse, saadetakse teavitus kohe; kaarti ei pea uuesti kinnitama ja avalikustama. Teavitus saadetakse ainult linnukese märkimisel (juba märgitud linnukese korral tavaline salvestamine uut kirja ei saada). Salvestamata kaardi teavitused saadetakse endiselt avalikustamisel.

### Postkasti saatmise vea vastus X-tee logis

- Kui Postkast lükkab teavituse saatmise tagasi, salvestatakse Postkasti vastuse olek ja sisu Haldus > X-tee logide kirje vastuseväljale (varem jäi see tühjaks) ja kirjutatakse teenuse (Ruuteri) logisse, nii et ebaõnnestumise põhjus on logist nähtav.

### Ruuter 0.12.1-rc ja DSL-i auditi värav

- Ruuter uuendati versioonile 0.12.1-rc. Uus admin-lõpp-punkt `/_/audit/dsl` ja `dsl-lint --audit` kontrollivad deklaratsioonide korrektsust; CI nõuab nüüd mõlema puu puhul 0 viga ja 0 hoiatust. Deklaratsioonide `allowlist` täpsustati vastavalt tegelikule kasutusele (puuduvad päised/väljad lisati, kasutamata väljad eemaldati).

## 2026-10-07

### Väärteomenetluse märke eemaldamine tehnokaardilt

- Sõiduki ja haagise tehnoandmete vormil on viitenumbri välja all nupp „Eemalda märge“, mis tühjendab menetluse liigi (lühi-/kiir-/üldmenetlus) ja viitenumbri. Seda saab kasutada ka siis, kui menetlust lõpuks ei alustata ja kontrolli tulemust (nt „Suunatud erakorralisele tehnoülevaatusele“) muuta ei saa. Enne eemaldamist küsitakse kinnitust („Kas oled kindel, et soovid menetluse info eemaldada?“). Tulemus, „Muu meede“ ja AutoVS § 51 märkeruut jäävad samaks.

### Tehnokaardi trükivorm mahub kahele lehele

- Sõiduki ja haagise tehnovormi (kontrollkaardi) PDF-is on selgitused, allmärkused ja haldusakti edasikaebamise tekst veidi väiksema kirjaga ning kontrollija ja juhi allkirja väli madalam (10 mm); edasikaebamise tekst ei lähe enam kolmandale lehele.
- Kontrollkaardi märkustes on rikke raskusaste (VO/OV/EOV) kohe rikke nimetuse järel sulgudes ega satu enam eraldi reale.

### Mitmerealised märkused ei tohi vormi avamist katki teha

- DataMapperi mallid kodeerivad vabatekstiväljad (märkused, kirjeldused, põhjendused) JSON-ina; varem tekitas märkuste väljal reavahetus või kaldkriips vigase vastuse ja vormi avamisel tuli „Serveri viga“ (nt sõiduki tehnoandmete vorm automaatridadega).

### Otsingu tulemustes maakond nimena

- Otsingu tulemuste tabelis ja eksporditud failis (xlsx/csv) näidatakse maakonda ning linna/valda nimena, mitte klassifikaatori koodina (nt „Jõgeva maakond“ asemel 197).

### Sisselogimisleht alati eesti keeles

- Sisselogimisleht avaneb alati eesti keeles, sõltumata brauseri keelest; keelt saab pärast sisselogimist vahetada.

### Teekasutustasu rikkumise andmed koondvormis

- „Andmed teekasutustasu nõude rikkumise kohta“ plokis on valik „Ei kohaldu“ eemaldatud; kui rikkumist ei ole, ei märgita midagi. Valitud rikkumise saab tühistada lingiga „Tühista valik“. Varem salvestatud „Ei kohaldu“ loetakse tühjaks.
- Kui rikkumist ei ole valitud (ja märkust pole), ei trükita teekasutustasu rida koondvormi ega sõidu- ja puhkeaja vormi väljatrükile.

### Sõiduki ja haagise tehnoandmete vormi parandused

- Märkuste väljale lisatavad automaatread algavad nüüd osa nimetusega (nt „Pidurisüsteem: …“), mitte klassifikaatori koodiga („CAA_4: …“). Vanad koodiga read trükitakse samuti nimetusega.
- Väljatrükil on pealkiri „…KONTROLLKAART“ (lõpust puudus T), osa 11 nimetus on „Muu tehniline viga“.
- Väljatrükil näidatakse kontrolli koha ja vedaja aadressi maakonda ning linna/valda nimena, mitte koodina; „muu tee“ valiku korral trükitakse „Muu tee“.
- Detailide lehel trükitakse märkeruut ainult lubatud raskusastmete (VO/OV/EOV) veergudesse; mittelubatud lahtrid jäävad tühjaks.
- Tehnokaardi väljatrüki pöördel on VO, OV, EOV ja (S) selgitused otse detailide tabeli all, ametliku sõnastusega.
- Tehnokaardi väljatrüki allmärkuste (1)–(8) tekstid vastavad ametlikule vormile (kategooria määrused nr 42 ja nr 39, direktiivi 2014/47/EL sõnastus, viited LS § 91 lg 2 p 5 ja § 196² lg 1 p 9).
- Vormi failiplokk ei näita enam veateadet, kui failide loendit ei õnnestunud laadida (viga näidatakse vaid üleslaadimisel, kustutamisel ja allalaadimisel).

## 2026-10-05

### Sidecar-teenuste (nysiis, s3-proxy, pdf-creator) sissetulev autentimine (#520)

- Kõik kolm teenust nõuavad nüüd päist `Authorization: Bearer <võti>` (`/health` jääb avatuks); puuduv või vale võti → 401. Ruuter saadab võtme kõigil kutsetel (8 DSL-i).
- Võtmed on uued konstandid `NYSIIS_API_KEY`, `S3_PROXY_API_KEY` ja `PDF_CREATOR_API_KEY` (`constants.ini`); sama nimega env-muutuja peab olema ka sidecar'i konteineris. **Keskkondades tuleb need lisada.**
- Fail-closed: nysiis ja s3-proxy ei käivitu, kui võti on seadmata. pdf-creator käivitub, aga vastab kõigile päringutele (v.a. `/health`) koodiga 503, kuni `PDF_CREATOR_API_KEY` on seatud; kohalikuks kasutuseks ilma võtmeta on selgesõnaline `PDF_CREATOR_ALLOW_NO_AUTH=1`. Varem lasi pdf-creator tühja võtmega kõik kutsed läbi.
- Admin-juhendisse (12. peatükk) lisatud „Siseteenuste API-võtmed“: SSM-parameetrid, ExternalSecret'id, väljalaskejärjekord, kontroll ja võtme vahetamine. DSL-testide konstandid ja `.env.example` sisaldavad uusi võtmeid.
- Tühikutest koosnev võti loetakse seadmata võtmeks ka pdf-creator'is (503) ja mitte-ASCII `Authorization` päis annab 401, mitte 500.

### CronManager'i ajastatud tööd saadavad teenusetokeni päisega (korrigeerib #515)

- Kõik CronManager'i tööd saadavad päise `x-internal-service-token` CronManager'i `headerEnvs` võimalusega (väärtus keskkonnamuutujast `INTERNAL_COMMUNICATION_KEY`, loetakse iga käivituse ajal); `POST/cron/.guard` erand on eemaldatud ja `/cron/*` nõuab taas tokenit. **Eeldab CronManager'i versiooni, mis toetab `headerEnvs`-i** (CronManager v0.2.3-alpha, turnerrainer/CronManager#46); vana versioon jätab tööfailid vahele (0 tööd). CronManager'i konteinerile tuleb anda `INTERNAL_COMMUNICATION_KEY` (devops: `cronmanager-secret`, SSM `internal/communication-key`).
- CronManager'i konteineri healthcheck nõuab nüüd, et `GET /jobs` (admin-tokeniga) tagastaks vähemalt ühe töö. Puuduv `INTERNAL_COMMUNICATION_KEY` jätab tööfailid vahele ja CronManager ise käivitub 0 tööga; nüüd muutub konteiner sel juhul `unhealthy`, nii et puuduv env tuleb välja juba deploy'l. Sama käsku tasub kasutada Kubernetes'e `readinessProbe`-s (vt admin juhend 12).
- Aegunud kasutajate öine deaktiveerimine liikus `/ljvis/users/deactivate-expired` pealt `/ljvis/cron/deactivate-expired-users` peale, et ka see töö jääks `/cron/*` erandi alla (muidu saaks CronManager'i tokenita päring 403).
- Pärast selle haru loomist lisatud `cleanup_perf_test_forms` (jõudlustestide öine koristus) kasutas samuti `exec`-skripti; viidud `type: http` peale, et PR kataks kõik CronManager'i tööd.

### Ruuteri väljuvad kutsed Resql-ile, TIM-ile ja DataMapper'ile kannavad teenusetokenit (#520, 3a)

- Kõik kutsed Resql-ile (`LJVIS_RESQL`, `LJVIS_RESQL_ARHIIV`), TIM-ile ja DataMapper'ile saadavad päise `x-internal-service-token` (sama väärtus `INTERNAL_COMMUNICATION_KEY`, mis ruuter-internal'i kaitseks). Teenused ignoreerivad päist: kasutajale ja deploy'le muutust pole, uusi konstante lisada ei ole vaja.
- Päist ei nõua praegu keegi: teenustevahelist autentimisvärava ei ehitata (otsus #520), kaitse jääb NetworkPolicy peale. Token on valmis, kui upstream (Resql, TIM, DataMapper, XTR) hakkab kutsujat autentima või võetakse kasutusele mTLS.
- XTR-i kontrollitud (xtr 0.5.0-rc lähtekood ja test): SOAP-lane (`ar`, `etoimik`, `mtr`, `liiklusregister`, 27 kutset) ei edasta päiseid ja saadab sisevõtme; **REST-lane (`rr/isikud`, `PK_*`, ERRU-lõpp-punktid XTR-i kaudu) edastab kõik päised turvaserverisse, seega sinna sisevõtit ei saadeta**. CI kontrollib seda (`scripts/check-internal-token-targets.py`).
- Plaan: `docs/planning/teenustevaheline-autentimine-faas3.md`.
### LJVIS1 SOAP-lepingu pakkumine XTR-i kaudu

- LJVIS1 X-tee SOAP-leping (`ljvis.wsdl`, kuus operatsiooni, sh `RegisterJobInspection_v2`) on pakutav XTR 0.5.0-rc kaudu; äriloogika jääb olemasolevatesse Ruuter.internal-i JSON-töötlejatesse. REST v1/v3 ja AJ liidesed jäävad alles. Juhend: `docs/xtee/09-xtr-soap.md`.

### Tööinspektsiooni aktide kordussaatmine

- X-tee (RegisterJobInspection v1/v2, REST v3) kaudu saabuv tööinspektsiooni akt tekib kohe staatusega „Kinnitatud“ (varem „Salvestatud“); e-toimiku sünkroonimine võtab selle seetõttu kohe käsile.
- Sama kontrolli ID täpne kordus ei loo uut kirjet. Muudetud andmetega kordus tagastab vea (HTTP 409 / SOAP Fault) ja andmeid ei muudeta — varem jäeti muudatus vaikselt kõrvale ja vastati „Success“. Sama kehtib kinnitatud, avaldatud, kustutatud ja arhiveeritud akti kohta.
- Samaaegsed sama ID-ga päringud loovad ühe akti. REST v3 senine käitumine (kordus tagastab olemasoleva akti) ei muutu.
- X-tee kaudu saabunud parandus kasutab sama samaaegse muutmise kaitset (`revision`) nagu kasutajaliides: kui kasutaja kinnitas akti samal ajal, saab X-tee tarbija vea (409) ja kinnitus jääb kehtima; kui parandus jõudis enne, näeb kasutaja teadet, et vormi muudeti vahepeal.
- `RegisterJobInspection` v1: liik „Sõitjate vedu“ määratakse ainult siis, kui sõitjateveo juhtide loendurid on nullist suuremad (varem piisas loendurite objekti olemasolust). Kehtib nii SOAP-i kui REST v1 kaudu.
- Kasutajaliideses salvestamine säilitab akti X-tee allika ID (`external_inspection_id`).

### Samaaegne muutmine: teade, kui keegi teine vormi vahepeal muutis

- Kui sama vormi on pärast sinu avamist salvestanud keegi teine (teine kasutaja, teine aken või e-toimiku sünkroonimine), siis sinu salvestus, kinnitamine või avalikustamine **ei kirjuta tema muudatusi enam vaikselt üle**. Ekraanile ilmub hoiatus „Seda vormi muutis vahepeal keegi teine …“, mis jääb nähtavale kuni sulgemiseni; laadi leht uuesti, vaata uusi andmeid ja salvesta oma muudatused uuesti.
- Kontroll on vormi tasemel (kõik 11 vormitüüpi). Uue vormi esmasalvestust, kustutamist ja menetluse tulemuse salvestust see ei mõjuta.

### E-toimiku päringu kaart ("Päri e-toimikust") ainult karistusregistri õigusega kasutajale

- Koondvormi (PPA) lehe ülaosas olev kaart „E-toimiku kvalifikatsiooni kontroll“ koos nupuga „Päri e-toimikust“ on nähtav ainult kasutajale, kellel on õigus `control_form.punishment_register`. Varem nägi seda igaüks, kellel oli koondvormi lugemisõigus.
- Sama kehtib Transpordiameti kontrollkaardi lehel.

### SQL on nüüd ainult INSERT ja SELECT (epic #522)

- Kõik andmebaasi kirjutamised on append-only: ükski Resql-mall ei tee `UPDATE`, `DELETE`, `TRUNCATE` ega `JOIN`-i. Erand on ainult säilitustähtaja järgne kustutamine pärast kontrollitud arhiveerimist (`archive/purge_confirmed.sql`). CI kontrollib seda igal PR-il (`tests/contract/check_resql_append_only.py`, erandite loend `.sql-rule-exemption`).
- Menetluse tulemuse, X-tee väljade, erakorralise ülevaatuse kuupäeva ja vedaja teavituse lipu salvestamine lisab vormile uue versioonirea; varasem rida jääb ajalukku ja vormi versiooninumber (/V) ei muutu. Versiooniajaloo vaates võib seetõttu ilmuda lisarida (sama versioon, sama staatus).
- Manuse kustutamine jätab algse rea alles ja lisab kustutusmärke; kustutatud manust ei näidata ega saa alla laadida.
- Samaaegne salvestamine ei kirjuta enam vaikselt üle: kõigil vormitabelitel on `revision` ja samaaegse topeltkirjutuse korral ebaõnnestub teine päring.
- Arhiveerimine kustutab tööbaasist vormi ajaloo ainult tervikuna; osaline ajalugu jääb järgmisse jooksu. Haldusjuhend peatükk 13.
- ErakorralineYVconfirm uuendab nii kinnitatud kui avalikustatud vormi (uus rida, staatus jääb samaks). Varem muutis see avalikustatud vormi puhul vana kinnitatud rida, mistõttu muudatus ei olnud vormil nähtav.
- Teavituste logi: Postkast 2.0 staatuse muutused salvestatakse eraldi sündmusena (`notifications.outbound_log_status_event`), `outbound_log` rida ei muutu. Vaates muutust pole.

### Sisemise ruuteri (ruuter-internal) kaitse teenusetokeniga (#515)

- `ruuter-internal` nõuab nüüd igal kutsel päist `x-internal-service-token` (väärtus `INTERNAL_COMMUNICATION_KEY` failis `constants.ini`); puuduv või vale token → 403. Erandid on X-tee teenused (`xroad/provide/*`, `xroad/v2/*`), mille kaitse on X-Road-Client kontroll ja Gateway.
- Varasem ws-broadcast jagatud saladus (`INTERNAL_COMMUNICATION_KEY`) on sama token: konstant jääb samaks, päis `x-viljus-knows-a-secret` on nimetatud ümber `x-internal-service-token`-iks. Keskkondades uusi konstante lisada ei ole vaja.
- CronManageri ajastatud tööd kutsuvad `ruuter-internal`-i skriptiga `docker/cronmanager/scripts/call-ruuter-internal.sh` (töö tüüp `exec`), mis loeb URL-i ja tokeni `constants.ini`-st. CronManageri konteinerisse tuleb seega mountida sama `constants.ini`.
- `erru-xml-adapter` vajab uut keskkonnamuutujat `INTERNAL_COMMUNICATION_KEY`.
- Dev-stackis ei ole `ruuter-internal` port enam `docker-compose.yml`-is hostile avatud; arenduseks avab 127.0.0.1:8089 uus `docker-compose.override.yml`.

### Kasutajaliides ei saada serveripoolselt tuletatavaid välju

Kontrollitud: kasutajaliides ei saada kirjutuspäringutes tegutseja andmeid (isikukood, nimi). Need tuletatakse serveris sisselogimise seansist. Seda hoiab nii CI reegel R8.

### Selge teade, kui vormi ei saa vaadata

- Kui vormi avamine ebaõnnestub, näeb kasutaja põhjust: „Teil puudub õigus seda vormi vaadata“ koos selgitusega, kes avalikustamata vormi näeb (looja, sama asutuse kolleeg õigusega „Minu asutuse vormid“, avalikustamata vormide vaatamise õigusega kasutaja), või „Soovitud vormi ei leitud“. Varem näidati kõigil juhtudel üldist „Tekkis viga“.

### Vormiotsing ja eksport järgivad sama nähtavusreeglit mis vormi avamine

- Otsingus ja otsingutulemuse eksportis (xlsx/csv) on nähtavad: kõik **avalikustatud** vormid; **enda** vormid mis tahes olekus; `control_form.view_organisation` õigusega kasutajale lisaks **oma asutuse kolleegide** vormid mis tahes olekus (nende vormitüüpide osas, mille lugemise õigus on olemas); `control_form.view_unpublished` õigusega kasutajale **kõigi** vormid mis tahes olekus.
- Varem näitas otsing vormitüübi lugemisõigusega kasutajale kõigi asutuste mustandeid; neid ei saanud avada (403). Nüüd ei ilmu otsingutulemustesse vorme, mida kasutaja avada ei saa.
- Vormi avamise reegel on sama: kolleegi avalikustamata vormi avamiseks on vaja `control_form.view_organisation` õigust (varem piisas samast asutusest olemisest).

### Turvaparandus: auditilogi ja failimanuse tegutseja tuleb seansist

- Auditilogi kirjed, failimanuse (üles-/allalaadimine, kustutamine) auditikirjed ja manuse looja märge ning koondvormi avalikustamise looja märge võtavad tegutseja (isikukood, nimi) nüüd alati sisselogitud TARA-seansist. Varem usaldasid `templates/**` päringu body välju `actor_personal_code` / `actor_name`, mistõttu sai otsepäringuga logisse kirjutada teise kasutaja nimel.
- Kasutajale nähtavat muutust pole: ametniku töövoogudes oli tegutseja varemgi sama.
- Epic #502, osa A1.
- Osa A2 (kirjutamine): manuse üleslaadimisel peab vormi number algama selle vormitüübi prefiksiga (nt `vr-`); muidu 400 `INVALID_FORM_NUMBER` ja S3-sse ei kirjutata. Ametniku töövoogudes muutust pole.
- Osa A2 (lugemine): vormi lugemine ID järgi (vorm, versioonid, alamvormid, väljatrükk, manuste loend ja allalaadimine) järgib omandireeglit: avalikustatud vormi näeb iga vormitüübi `.read` õigusega ametnik; avalikustamata (salvestatud/kinnitatud) vormi näeb ainult looja, looja asutuse kolleeg või `control_form.view_unpublished` omaja, muidu 403. Vormiotsing jääb samaks.
- Osa D: CI kontrollib nüüd turvareegleid (identiteet ainult seansist, `allowlist` igal DSL-il, `strict` mallid, manuse prefiks, lugemise omandikontroll, `template:` kutsete leping, frontend ei saada identiteedivälju); regressioon ebaõnnestub CI-s.
- Osa B: audit-, faili- ja PDF-mallid on `strict: true` (tundmatu võti päringus → 400) ja `actor_*` väljad on nende deklaratsioonidest eemaldatud; kõigil Ruuteri DSL-idel (v.a `*.guard.yml`) on `allowlist`.

### PPA kontrollvormide parandused

- Vormiotsing: „Vedaja riik" filtris on lisaks Eesti / Välisriigi segmentidele kõik riigid, mille vedaja kohta on kontroll tehtud.
- Riskitasemete leht: pealkiri „Eesti veoettevõtjate riskitasemed", otsinguväli „Eesti veoettevõtja nimi".
- Kontrolli koht: „Muu tee" valimisel saab sisestada tee numbri; nimetus täidetakse muude teede loetelust (klassifikaator ROAD_OTHER, täidetakse haldusvaates).
- Üldosa: „Lisa haagis" nupp on viimase haagise andmete all. Nupud „Ava haagise tehnokontrollvorm" ja „Ava meeskonnaliikme sõidu- ja puhkeaja kontrollvorm"; „Eemalda meeskonnaliige" on alati aktiivne (eemaldab ka alamvormi).
- Salvestamisel kerib leht esimese täitmata/vigase välja juurde.
- ADR vorm: „Autojuhi abi andmed" on vaikimisi suletud (nupp „Ava"); väljatrükil trükitakse mitme rikkumiskirjega punkti iga kirje oma reana.
- Väljatrükid: tehnokaart mahub 2 lehele (selgitused ja vaidlustamise tekst teise lehe lõppu); sõidu- ja puhkeaja väljatrükil ainult kontrollitud osad, rikkumised artikli, kirjelduse ja raskusastmega (ilma koodita).
- Sõidu- ja puhkeaja vorm: „Dokumendi või õiguse kontroll" on nähtav ka tulemuse „Korras" korral; „Nõuetekohane" → „Kontrollitud".
- Koondvormile saab lisada kontrollvorme ka siis, kui olemasolevad alamvormid on kinnitatud (kuni koondvorm pole avalikustatud).
- Kinnitatud alamvormi (mootorsõiduk, haagis, ADR, veo katkestamine) saab muuta selle looja või koondvormile märgitud kontrolli läbiviija; „Muuda" nupp on neile nähtav. Avalikustatud vormi muudab ainult administraator.
- Töölaua „Minu asutuse vormid" valik nõuab uut õigust `control_form.view_organisation` (omista grupihalduses).

### X-tee dokumentatsiooni parandus

- LJVIS 2 X-tee alamsüsteem on KLIM registrikoodiga: `ee-dev/GOV/70001231/ljvis2`, `ee-test/GOV/70001231/ljvis2`, `EE/GOV/70001231/ljvis2` (varem oli dokumentides vana MKM kood 70003158 ja `ljvis`).
- Rahvastikuregistri teenus on `EE/GOV/70008440/rr/domesticDataExchange/isikud` (varem `RR404_isik/v3`).

## 2026-10-03

### Ajapõhine arhiveerimine (lihtsalt sisse-/väljalülitatav)

- Uus funktsioon: vormid, mille viimasest tegevusest on möödas seadistatav arv aastaid (vähemalt 3), kopeeritakse eraldi arhiivibaasi.
- Funktsioon on **vaikimisi välja lülitatud**. Seaded (`enabled`, `retentionYears`, `purge`, `batch`, `dryRun`) on ühes kohas:
  `DSL/CronManager/archive-aged-forms.yaml`.
- Valik, kas pärast arhiveerimist kustutatakse kirje tööbaasist (`purge`, vaikimisi ei kustutata). Kustutatakse ainult siis, kui arhiivibaas on iga rea olemasolu eraldi kinnitanud.
- Koondvorm ja selle alamvormid arhiveeritakse koos; vormi ajalugu jääb loetavaks ka pärast arhiveerimist.
- Juhend: `docs/admin-guide/13-arhiveerimine.md`; otsus ADR-012.

### Dokumentatsioon

- Migratsioon: strateegia (cutover/rollback), andmekaardistus, kvaliteedikriteeriumid, testi- ja lõppraporti mall.
- Jõudlus- ja koormustestid (k6) ning nende kirjeldus; turvaparanduste raport.
- Integratsioonide ülevaade, mall ja versioonimise põhimõtted; teavituste spetsifikatsioon; andmemudeli ER-skeem.

### Postkasti päringu keeleväli

- Postkast 2.0 päringus saadetakse alati `notification_language: "ET"` (varem `language` kutsuja või liigi vaikekeelega). LJVIS-i enda logis jääb keel endiselt väiketähtedega.

### Tehnokaardi raskusastmed (punktid 7–9)

- Punktid 7.9 „Sõidumeerik“, 7.11 „Läbisõidumõõdik“, 8.2.1.2, 8.2.2.1 ja 8.2.2.2: valitav raskusaste on ainult OV.
- Punktid 8.1.1, 8.4.1 „Nähtav suits“, 8.4.2 „Vedelikulekked“, 9.2 ja 9.3: valitavad raskusastmed on OV ja EOV.
- Punkt 8.4.2 on nimekirjas ühe korra.

### Veose kinnitamine (punktid 10, 20, 30)

- Rikete raskusastmed vastavad direktiivi 2014/47/EL III lisa tabelile: punktides 10.x ja 20.x on esimene põhjus (tähis „a“) OV ja teine, raskem põhjus („b“) EOV. Erandid: 20.1.2.1, 20.1.2.2, 20.1.3.1 ja 20.4.1 „a“ on VO ja OV, 20.3.2 „a“ on VO ja „b“ OV, 20.6.1 ja 30 on EOV.
- Üldhinnangu read A–D: raskusastet otsustab inspektor, seega on valitavad VO, OV ja EOV.
- Parandatud mõne rikke nimi direktiivi sõnastuse järgi (20.1.2.2, 20.1.2.3, 20.1.3.1, 20.4.1, 10.1.1).

## 2026-10-02

### Klassifikaatori väärtuse piiramine vormidele

- Haldus → Klassifikaatorid → väärtuse lisamisel ja muutmisel on uus mitmikvaliku väli „Piira vormidele“. Valitud vormidel kuvatakse väärtus valikus, teistel vormidel mitte. Kui ühtegi vormi pole valitud, on väärtus kasutusel kõigil vormidel (nii nagu seni).
- Veondusjärelevalve (SP) vormid on valikus ühe rühmana: rühma päisega saab valida kõik alamvormid korraga, eraldi saab valida ka koondvormi üldandmed.
- Klassifikaatori väärtuste tabelis on uus veerg „Vormid“.
- Piirang kehtib ainult vormi muutmisel. Vormi vaatamisel kuvatakse ka varem salvestatud väärtus, mis on hiljem vormilt piiratud.
- Parandus: klassifikaatori väärtuse muutmine ei kustuta enam väärtuse ülemat väärtust ega selgitust (nt vormitüübi töölaual kuvamise märge).
- Skeemimuudatus: uus tabel `classifier.classifier_value_form_scope`.

### Meeskonnaliige koondvormi üldosas

- Koondvormi üldosas on autojuhi andmete all nupp „Lisa meeskonnaliige“, mis avab meeskonnaliikme andmete ploki (samad väljad nagu juhil, sh isikukoodi otsing). Plokki saab eemaldada nupuga „Eemalda meeskonnaliige“, kuni tema kontrollvormi pole lisatud.
- Ploki all on nupp „Lisa meeskonnaliikme sõidu- ja puhkeaja kontrollvorm“ (nagu haagisel). Ülemisest „Lisa“ nupust ja töölaualt meeskonnaliikme vormi enam lisada ei saa.
- Meeskonnaliikme isikuandmed salvestatakse ka tema sõidu- ja puhkeaja kontrollvormi andmetabelisse. Vormil kuvatakse veoliigi ploki kohal ainult meeskonnaliikme ees- ja perenimi (andmeid vormil ei muudeta).
- Avalikustatud meeskonnaliikme vormi saab otsida meeskonnaliikme isikukoodi ja nime järgi (varem leiti see ainult koondvormi juhi/meeskonnaliikme kaudu).
- E-toimiku öine otsuste sünkroon (01:35) kontrollib meeskonnaliikme vormide menetlusi meeskonnaliikme isikukoodi järgi, mitte juhi omade järgi.
- Meeskonnaliikme sõidu- ja puhkeaja vormi väljatrükk näitab meeskonnaliikme andmeid vormi enda andmetest (mitte koondvormi hilisemast versioonist).
- X-tee isikukontroll tagastab ka meeskonnaliikme vormid (`MEESKONNALIIGE_SOIDU_PUHKEAEG`).
- Olemasolevatele meeskonnaliikme vormidele kantakse andmed üle koondvormi teisest juhist.
- Parandus: e-toimiku öine sünkroon (sõidu- ja puhkeaeg, mootorsõiduki ja haagise tehnokontroll) ei leidnud juhi isikukoodi (vale väljanimi) ja töölaua juhi nimi jäi tühjaks; nüüd loetakse õigeid välju.

### Tehnokaardi pidurisüsteemi ja rooliseadme raskusastmed

- Punkt 1.1.7 „Piduriklapid/ventiilid“: valitavad raskusastmed on VO ja OV (varem ka EOV).
- Punkt 1.1.8 „Haagisepidurite ühendused“: valitavad raskusastmed on VO, OV ja EOV (varem ainult OV ja EOV).
- Punkt 1.1.15 „Piduritrossid, -vardad, -hoovastik“: valitavad raskusastmed on OV ja EOV (VO eemaldatud).
- Punkt 1.1.17 „Pidurdusjõu regulaator“: valitavad raskusastmed on VO, OV ja EOV (varem VO puudus).
- Punkt 1.1.20 „Haagisepidurite automaatne rakendumine“: valitav raskusaste on ainult OV (varem EOV).
- Punkt 1.4.1 „Seisupiduri toimimine“: valitav raskusaste on ainult OV (varem OV ja EOV).
- Punkt 1.4.2 „Seisupiduri tõhusus“: valitav raskusaste on ainult OV (varem OV ja EOV).
- Punkt 2.1.1 „Roolimehhanismi seisund“: valitavad raskusastmed on VO, OV ja EOV (varem VO puudus).
- Punkt 2.2.2 „Roolisammas/roolikann ja hoovad“: valitavad raskusastmed on OV ja EOV (varem ainult OV).
- Punktid 2.3 ja 2.5 „Haagise esitelje pöördering“: valitavad raskusastmed on OV ja EOV. Punkt 2.6 „Elektrooniline roolivõimendi (Electronic Power Steering, EPS)“: ainult OV. Punkti 2.4 ei ole; punktide 2.5 ja 2.6 nimedes oli varem vale number (2.4 ja 2.5), nii vormil kui väljatrükil.
- Punkt 3.6 „Tuuleklaasi soojendi“: valitavad raskusastmed on VO ja OV (varem ainult VO).
- Punkt 4.1.2 „Lähitulelaternate reguleeritus“: valitav raskusaste on ainult OV (varem VO ja OV).
- Punkt 4.2.2 „Ääretulelaternad — lülitamine“: valitavad raskusastmed on VO ja OV (varem ainult OV).
- Punkt 4.4.2 „Suuna- ja ohutulelaternad — lülitamine“: valitavad raskusastmed on VO ja OV (varem ainult OV).
- Punkt 4.5.3 „Udutulelaternad — lülitamine“: VO ja OV (varem ainult OV). Punkt 4.5.4 „Udutulelaternad — vastavus nõuetele“: ainult OV (varem VO ja OV). Punkt 4.7.2 „Tagumise registreerimismärgi tule latern — vastavus nõuetele“: VO ja OV (varem ainult OV).
- Punkt 4.10 „Veduki ja haagise ühendusjuhtmed“: VO ja OV (EOV kustutatud). Punkt 4.14.2 „Päevatulelaternad — vastavus nõuetele“: ainult OV (varem VO ja OV). Punkt 5.3.1 „Vedrud ja stabilisaator“: VO, OV ja EOV (varem VO puudus).
- Punkt 6.1.4 „Kaitserauad, allasõidutõkked, esikaitsesüsteemid“: OV ja EOV (varem VO ja OV).
- Punkt 6.1.8 „Mootori kinnitused“: OV ja EOV (varem VO, OV ja EOV). Punkt 6.1.9 „Mootor“: ainult OV (varem VO ja OV).
- Punkt 6.2.1 „Kabiin, kere ja pealisehitus — seisund“: OV ja EOV (varem VO, OV ja EOV).
- Punktid 6.2.5 „Juhiiste“ ja 6.2.6 „Muud istmed“: VO, OV ja EOV (varem VO puudus).
- Punkt 6.2.9 „Muud sõiduki sise- ja välisseadmed või varustus“: VO ja OV (varem ainult OV).
- Väljatrüki rikete loetelu vastab nüüd vormi klassifikaatorile: kustutatud punktid (0.3, 0.4, 3.7, 7.13.x) on välja jäetud, punktid 4.2.x, 4.12 ja 8.4.2 on õigete nimedega ning lisatud on 4.14.1, 4.14.2, 8.4.1 ja 11.1. Veose kinnitamise (punkt 10) rikete nimed prinditakse nime, mitte koodina.
- Sama kehtib väljatrükil.

## 2026-10-02

### Riskiskoor ei arvesta enam mustandeid ega kustutatud vorme

- Riskiskoori arvutus loeb alamvormidest (SP juht / meeskonnaliige) ainult viimast avalikustatud versiooni. Avalikustatud juhtumi alamvormi hilisem mustand või kinnitatud, kuid avalikustamata muudatus ei mõjuta skoori enne avalikustamist.
- Kustutatud alamvormi ja kustutatud koondvormi rikkumisi ei arvestata. Varem jäid need skoori sisse.
- Alamvormi (juht, meeskonnaliige) või koondvormi kustutamine arvutab ettevõtte riskiskoori kohe ümber; varem uuenes see alles öise ümberarvutusega.

## 2026-10-01

### Testidokumentatsioon

- Dokumentatsiooni uus jaotis „Testimine“ sisaldab testiplaani, testilugusid
  (sh kõik UI-testilood sammude ja tulemusega), testiraportit koos testitud
  nõuete nimekirjaga ning kõigi API-testide nimekirja tulemustega.
- X-tee juhendite juurde lisandus X-tee testprotokoll: pakutavate ja
  kasutatavate teenuste testid ning arendaja-mocki kontrollid.
- Testilood ja API-testide nimekiri genereeritakse päris testijooksu
  tulemusest (`scripts/generate-ui-testlood.py`, `scripts/generate-api-test-report.py`).
- Lõpptarne Confluence'i lehel on testidokumendid, testiraport ja X-tee
  testprotokoll; lehe siselingid viivad nüüd GitHubi dokumentidele.

### Haldusvaadete parandused (leitud uute UI-testidega)

- Kasutajate otsing leiab kasutaja nüüd ka isikukoodi järgi, nagu juhend
  lubab. Varem otsiti ainult ees- ja perekonnanime järgi. Sama kehtib
  kasutajagrupi liikmete ja gruppi lisatavate kasutajate otsingus.
- Kui kasutaja ligipääsu lõppkuupäevaks pannakse tänane kuupäev, näitab
  kasutaja olek nüüd „Deaktiveeritakse“. Varem kuvati ajavööndi vea tõttu
  „Aktiivne“; öine protsess deaktiveeris kasutaja sellest hoolimata õigel ajal.
- Klassifikaatori väärtuse muutmisel ei saa kehtivuse lõpp olla sama
  kui algus. Varem näitas vorm „Klassifikaatori väärtus on muudetud“, kuigi
  andmebaas lükkas muudatuse tagasi ja midagi ei salvestunud.
- Klassifikaatorisse ei saa lisada teist sama koodiga väärtust; vorm
  näitab veateadet. Varem lisati duplikaat ja rippmenüüdes kuvati neist
  vaid üks.
- „E-toimiku X-tee logid“: lüliti „e-toimiku“ ↔ „kõiki“ uuendab nüüd ka
  tabeli sisu. Varem muutus ainult silt ja veerud, kuni vajutati „Otsi“.
### Vedaja teavitus PPA ja Transpordiameti vormidelt

- Sõidu- ja puhkeaja (juht, meeskonnaliige), TRAM-kontrollkaardi ning sõiduki ja haagise tehnovormi kinnitamisel on nupu „Kinnita“ kõrval linnuke „Teavita vedajat rikkumisest (saadetakse avalikustamisel)“.
- Kui linnuke on märgitud, saadetakse vedajale (äriregistri e-posti aadressile) avalikustamisel raske rikkumise teavitus. Teavitus saadetakse ainult MSI, VSI või SI rikkumise korral. Linnuke võetakse arvesse ka siis, kui vormi avalikustamine toimub hiljem, sh e-toimiku öise otsuse järel automaatselt avalikustatavatel TRAM-kaardil ja tehnovormidel.
- Teavituse reg-nr väljal on sõiduk ja haagised komaga eraldatult.
- Postkasti malli uued muutujad `MSIViolationsList`, `VSIViolationsList` ja `SIViolationsList`: rikkumised raskusastme kaupa, iga rikkumine eraldi real kujul „kood - nimetus“ (ridade vahel `<br>`). Muutuja on tühi, kui sellist raskusastet ei ole. Saadetakse nii PPA/TA vormidelt kui välisriigi kontrollkaardilt; mallis tuleb need ise paigutada.
- Skeemimuudatus: uus tabel `notifications.carrier_notification_request`.

### Vedajale saadetava teavituse kontrolli koht on riigi nimetusega

- Raske rikkumise teavituses vedajale on „Kontrolli koht“ nüüd riigi nimetus (nt „Läti“), mitte ISO kood. Postkasti malli muutuja on `inspectionCountry`; mall `docs/pk2-templates/carrier_violation.json` tuleb Postkastis uuendada (`{{inspectionCountryCode}}` → `{{inspectionCountry}}`). Sama nimetus on tööinspektsiooni välisriigi ettepaneku teavituses.

### Tööinspektsiooni teavitus: sõidumeerikust või juhikaardilt andmed alla laadimata

- Autojuhi või meeskonnaliikme sõidu- ja puhkeaja kontrollkaardi avalikustamisel, millel on märge „andmed alla laadimata“, saadetakse Postkasti kaudu teavitus Tööinspektsiooni esindajale.
- Haldus → „Postkasti mallide ja vastuvõtjate seaded“ on uus teavituse liik „Sõidumeerikuandmete alla laadimata jätmise teavitus“ (vaikeadressaat juri.milov@ti.ee, muudetav). Postkastis tuleb luua mall `docs/pk2-templates/labor_tachograph_not_downloaded.json` põhjal.

### Kasutajaliidese terminid ühtlustatud

- Olek „Avalikustatud“ on igal pool ühtemoodi: otsingu olekufiltris, vormi teadetes („Vorm on avalikustatud“), lukustatud vormi veateadetes ja NU sobimatusteate allikadeklaratsiooni teadetes oli varem „Avaldatud“.
- Meeskonnaliikme sõidu- ja puhkeaja alamvormi lühinimi on „Sõidu- ja puhkeaeg (meeskonnaliige)“ (varem „kaassõitja“ või „kaasreisija“, sh auditilogis).
- Rikkumiste raskusastmed on läbivalt: kõige raskem rikkumine (MSI), väga raske rikkumine (VSI), raske rikkumine (SI), kergem rikkumine (MI). Varem oli kodanikuvaates „Eriti tõsine“, „Ülitõsine“, „Väga tõsine“, „Tõsine“ ja „Vähetõsine“; samuti said NCR rikkumise kategooria ja ADR rikkumiste rühmade klassifikaatorid „väga tõsine“/„tõsine“ asemel „väga raske“/„raske“.
- Vormide lühinimed on otsingus, murupurus ja kodanikuvaates samad (nt „Välisriigi kontrollkaart“, „Sõiduki tehnonõuetele vastavus“, „Tööinspektsiooni kontrollkaart“). Kodanikuvaate kontrolli tulemused on samas sõnastuses kui vormil.
- Hea maine vormi pealkiri on „Hea maine nõudele mittevastavaks tunnistatud veokorraldusjuhi andmevorm“.
- ERRU: menüüpunktid on kujul „nimi + kood“ (nt „Mainepäringud CGR“). CGR- ja NU-vormidel on „kutsetunnistuse“ ja „kutseoskuse tunnistuse“ asemel „ametialase pädevuse tunnistus“, nagu väljade siltidel.
- Väiksemad ühtlustused: „Sihtnumber“ (varem osal vormidel „Postiindeks“), „Sõiduki reg-nr“ loendite veergudes, „E-toimiku X-tee logid“, „Laadi fail üles“, „Muuda rikkeid“. Otsingutulemuste veerg „Vedaja“ on nüüd „Ettevõte“, nagu filtris.
- Töölaua vaate valik „Minu organisatsioonid“ on nüüd „Minu asutuse“.
- Pöördumine on läbivalt „teie“ vormis (nt „Kas soovite jätkata?“, „Salvestage vorm enne failide lisamist“).
- Parandatud kirjavead: „Liiklusjärelevalve“ (jalus), „Struktuuriüksus“, „siduda“, „nimetusega“, „vaheaja“, „Mittetäitmise põhjus“.
### Otsingu tulemuse allalaadimine (xlsx / csv)

- Vormiotsingu lehel on õigusega `form.export` kasutajal nupud „Laadi tulemus alla (xlsx)“ ja „(csv)“.
  Fail sisaldab kõiki otsingutingimustele vastavate vormide viimase versiooni andmevälju (üks rida vormi kohta).
- Allalaadimiseks tuleb filtris valida vormitüüp ja vajutada „Otsi“; eksport hõlmab ainult seda tüüpi.
  Kasutaja peab lisaks `form.export`-ile omama selle vormitüübi lugemisõigust.
- Allalaaditava faili veergude pealkirjad on eesti keeles (nt „Sõiduki reg-nr“, „Juhi eesnimi“, „Haagise reg-nr“). Olek (`Olek`, `Koondvormi olek`) on eesti keeles (Salvestatud / Kinnitatud / Avalikustatud / Kustutatud); muud lahtrite väärtused (klassifikaatorite koodid) on endiselt andmebaasi kujul.
- Alamvormide (SP, tehnokaart, ADR, KV) real on lisaks nende endi väljadele ka koondvormi väljad: sõiduk (sh `vehicle_reg_nr`, `vehicle_vin`), haagised, juhid, ettevõte ja kontrolli andmed; koondvormi number ja olek on veergudes `compound_form_number` ja `compound_status`. Veerud on andmebaasi tabeli järjekorras.
- Juht ja meeskonnaliige on eraldi veergudes (`driver_*`, `teammate_*`: perekonnanimi, eesnimi, sünniaeg, Eesti isikukood, kodakondsus, välisriigi isikukood). Haagiste registreerimismärgid on eraldi veerus `trailer_reg_nr` (komaga eraldatud), täielik haagiste JSON jääb veergu `trailers`. Teised korduvad plokid (rikkumised jms) on lahtris JSON-tekstina. Ülempiir on 5000 vormi.
- Iga allalaadimine kirjutatakse auditilogisse (`form.export`).
- Uus õigus `form.export` lisatakse kataloogi; gruppidele omistab selle haldur grupihalduse vaates.

### Vormiotsingu parandused

- Isiku (juhi) otsing leiab nüüd isikukoodi või nime järgi ka koondvormid ja kõik alamvormid (SP, tehnokaart, ADR, KV). Varem jäid need tulemusest välja.
- Avalikustatud vormid on otsingus nähtavad kõigile kasutajatele ja iga kasutaja näeb alati enda loodud vorme. Salvestatud ja kinnitatud vorme näeb lisaks õigusega `control_form.view_unpublished` kasutaja (administraator) kõigi asutuste kohta.
- Uus filter „Vedaja riik“ (Kõik / Eesti / Välisriigi vedaja): Eesti hõlmab vedaja riigiga EE või määramata vormid, Välisriigi vedaja kõiki muid riigikoode.
- Uus otsinguväli „Kontrollkaardi nr“: leiab vormi numbri täieliku või osalise sisestuse järgi (suur- ja väiketähte ei eristata).
- „Maakond“ on nüüd rippmenüü (vaikimisi tühi); varem tekstiotsing nimega ei leidnud midagi, sest vormid hoiavad maakonna klassifikaatori väärtuse võtmena.

## 2026-09-30

### Administraatori juhend: esimese superadmini loomine ja paigaldus (devops)

- „Esimese superadmini loomine“ on nüüd administraatori juhendi eraldi peatükk (varem ainult töödokumentides), nii et see avaldub Confluence'is püsivalt.
- Uus peatükk „Paigaldus ja keskkonnad (devops)“: teekond koodist keskkonda, `ljvis2-devops` repo ja Helm chart'ide ülevaade, tabel „mida kus muuta“, keskkonnad, `constants.ini` muutujad, SSM-i parameetrid, uue keskkonna lisamine ning teadaolevad lüngad.

### Postkasti teavituse malli muutujad ühtlustatud mallifailidega

- Välisriigi rikkumise vormi teavitused (vedajale ja tööinspektsioonile) saadavad Postkasti muutujad samade nimedega, mida kasutavad mallifailid (`formNumber`, `companyName`, `companyRegCode`, `inspectionDateTime`, `inspectionCountryCode` jne). Varem saadeti teised nimed (`controlFormId`, `carrierName`, ...), mistõttu jäid mallis muutujate kohad tühjaks.
- Postkast 2.0 päringusse lisati `language` (teavituse keel: kutsuja väärtus, muidu liigi vaikimisi keel), et Postkast valiks õige keele mallisõnumi.
- Haldus → „Postkasti mallide ja vastuvõtjate seaded" → teavituse liigi vaates on uus kaart „Malli muutujad", mis näitab, milliseid muutujaid saab mallis kasutada.

### Tehnovormi PDF: rikete loetelu mahub alati ühele lehele

- Sõiduki ja haagise tehnovormi (kontrollkaardi) trükise „Kontrollitavate detailide loetelu" on nüüd üks leht: kõik read kolmes veerus, font ja reakõrgus kohanduvad ridade arvuga. Varem jagunes loetelu mitmele lehele.
### Tehnoseisundi kontrollkaart: „Muu meede“ säilib pärast salvestamist

- Sõiduki ja haagise tehnoseisundi kontrollkaardil hüppas pärast salvestamist või kinnitamist
  tulemus tagasi „Tehniliselt korras“, sest „Muu meede“ märget ei loetud andmebaasist tagasi.
  Märge (ja „Sõidukeelu / autoVS 51 lg 3 p 1“ märge) kuvatakse nüüd õigesti.
- „Muu meede“ korral on nähtaval ka rikkumiste valikud (MSI/VSI/SI); varem peideti need,
  kui tulemus oli „Tehniliselt korras“.

### Koondvormi üldosa avalikustub serveris, kui viimane alamvorm avalikustatakse

- Kui viimane aktiivne alamvorm (tehnokaart, SP, ADR, KV) avalikustatakse ja koondvorm on
  kinnitatud, avalikustub koondvormi üldosa automaatselt serveris. Varem tegi seda ainult brauser
  ja üldosa jäi kinnitatuks, kui selle vormi valideerimine vaikselt ebaõnnestus või alamvorm
  avalikustati mujalt kui koondvormi lehelt.
- Alamvormi avalikustamine ei ebaõnnestu, kui üldosa automaatne avalikustamine ebaõnnestub.
- Koondvormi avalikustamine on idempotentne: juba avalikustatud koondvormist ei teki uut versiooni.
- Koondvormi avalikustamise auditikirjes on nüüd vormi number.

### Andmejälgija: eesti.ee kasutusteabe päring vastab RIA protokollile (v1.6.1)

- `findUsage`, `usagePeriod` ja `heartbeat` tagastavad vastuse protokolli kujul — varem oli
  sisu Ruuteri `{"response": "…"}` ümbrises JSON-tekstina ja eesti.ee ei saanud seda lugeda.
  `findUsage` kukkus varem igal päringul 500-ga (query parameetrid loeti valest kohast).
- Isikukoodi võib anda `EE` eesliitega või ilma; eesliide eemaldatakse enne otsingut.
- Kasutusteabe vastuses on kirjete koguarv ning töötleja kood, nimi ja süsteem; `usagePeriod` ei
  anna enam viga.
- Esindusõigusega päring (nt vanem vaatab lapse andmeid) töötab: `X-Road-UserId` ei pea enam
  vastama `userCode`-ile.
- `totalUsages` on õige ka viimasest lehest kaugemale küsides; küsitud `limit`-it ei kärbita
  1000-ni; vigane `offset`/`limit`/kuupäev annab 400 (mitte 500); tühjad valikulised väljad
  jäetakse vastusest välja.
- `usagePeriod` tagastab alati `periodStart`-i (tühja logi korral praeguse aja);
  `heartbeat` tagastab `FAIL`, kui kasutusteabe andmebaas ei vasta.
- X-tee leping: AJ teenus on eraldi failis `docs/xtee/FindUsageOpenapi.yaml` (üks teenus
  `findUsage`, otspunktid `/v2/findUsage`, `/v2/usagePeriod`, `/v2/heartbeat`), turvaserverile
  URL-ilt `/ljvis/xroad/v2/openapi`. Turvaserveri teenuse URL on `/ljvis/xroad` (mitte `/ljvis/xroad/v2`).
- LJVIS2 enda päringud (rahvastikuregister, äriregister, MTR) ja koondvormi kinnitamine
  kuvatakse kodanikule Kliimaministeeriumi (70001231) tehtuna, süsteemiks „Liiklusjärelevalve
  infosüsteem (LJVIS2)". Varem oli koondvormi kirjetes asutuse koodi asemel sisemine id ja nimi puudus.
- Andmejälgija ja X-tee juhendid on Confluence'is ajakohased; uus leht „LJVIS2 · Andmejälgija (AJ)
  seadistamine" ning Lõpptarne lehelt on viited X-tee ja Andmejälgija juhendilehtedele.
- X-tee juhendites on õiged keskkondade aadressid (`https://ljvis2dev.xtpnl.kemitaws.ee` jt, ilma
  pordita) ning mõlema OpenAPI lepingu aadressid.
### Kontrollvormid: kontrollija ametikoht ja struktuuriüksus täituvad kasutaja andmetest

- „Sõidukit kontrollinud ametiisiku andmed" plokis eeltäidetakse nüüd lisaks nimele
  ka asutus, ametikoht ja (olemasolul) struktuuriüksus kasutaja profiilist. Varem
  ei jõudnud need väärtused seansi vastusesse ja väljad jäid tühjaks.

### Koondvorm: alamvormi saab avalikustada sõltumata teistest alamvormidest

- Kinnitatud alamvormil (ilma väärteomenetluseta) on „Avalikusta" nupp kohe olemas,
  ka siis kui mõni teine sama koondvormi alamvorm on veel „Salvestatud". Varem tekkis
  nupp alles siis, kui kõik alamvormid olid kinnitatud.
- Kui alamvormil on salvestamata muudatusi, palutakse need enne avalikustamist salvestada.
- Väärteomenetlusega alamvormi avalikustatakse endiselt menetluse tulemuse täitmise järel.

### Koondvormi üldosa avalikustub ainult koos viimase alamvormiga

- Koondvormi üldosa ei saa enam eraldi avalikustada: see õnnestub alles siis, kui
  kõik alamvormid (v.a kustutatud) on avalikustatud. Muidu tagastab teenus
  vea `subforms_not_published` (422). Kasutaja jaoks käitub üldosa nagu
  varem — avalikustub automaatselt viimase alamvormi avalikustamisel.

### Koondvorm: haagise tehnokaardi „Kontrollitud" ja tehnovead töötavad haagise enda kaardil

- Haagise tehnokaardil ei saanud osa „Kontrollitud" märkida ning valitud tehnovea
  märkimine mõjus sõiduki kaardile, mistõttu haagis jäi tulemuseks „Korras".
  Nüüd salvestuvad osade märked ja tehnovead selle kaardi enda andmetesse, kus
  neid tehti.

### Sõidu- ja puhkeaja kontrollkaart: nõuete kontrolli plokk on vaikimisi avatud

- „Sõidu- ja puhkeaja nõuete kontroll" akordion avaneb kaardil automaatselt, et
  selles olevat kohustuslikku välja (rakendatakse / ei rakendata / ei kontrollitud)
  ei jääks kogemata täitmata.

### Rooma I ja lähetamise rikkumiste raskusaste

- Rooma I rikkumise raskusaste on **VSI** (varem oli mõnes keskkonnas ekslikult
  MI/MSI). Rooma I ja autojuhi lähetamise rikkumistel on nüüd kõigis keskkondades
  ERRU rikkumise kood (nt `VSI874`, `SI951`) ning raskusaste tuletatakse koodist.
- Rikkumise valikus näidatakse tehnilise koodi asemel raskusastet.
- Varem salvestatud vormide vanad koodid (`ROOMA_I_01_MI`, `LAHETAMINE_0X_MI`)
  asendatakse ERRU koodidega.

### Välisriigi rikkumise kontrollkaart: NCR andmete ülekanne ja teavituse linnuke

- NCR teatest loodud kaardil kuvatakse iga MSI/VSI/SI rikkumise ees välisriigis
  rakendatud karistus (nt „Trahv", „Hoiatus") ning välisriigi taotletud
  karistus (nt „Taotletud: Ühenduse tegevusloa ajutine äravõtmine").
- Kergemate rikkumiste arv ja rikkumised loetakse sissetulnud NCR teatest ka
  siis, kui juhtumil on hilisemaid kirjeid (nt vastuse mustand).
- Pärast vedaja teavituse edukat väljasaatmist avalikustamisel võetakse
  „Teavita vedajat rikkumisest" linnuke maha. Muudatuse korral tuleb see uuesti
  märkida, et teavitus muudetud andmetega uuesti läheks.
- Avalikustatud (kirjutuskaitstud) kaardil jäävad nähtavaks ainult välisriigis
  avastatud MSI/VSI/SI rikkumised; muutmisel on kõik rikkumised taas nähtaval.

### Sissetuleva NCR teate vaade ja vastusvorm täielikumaks

- Teate päises kuvatakse nüüd teate kuupäev ja kellaaeg.
- Kontrolli kokkuvõttes kuvatakse kergema rikkumise kuupäev ja kergemate
  rikkumiste arv (puudumisel „—").
- Iga raske rikkumise all kuvatakse eraldi kehtestatud karistused (tunnus,
  liik, täide viidud, lõpliku otsuse kuupäev, alguse ja lõpu kuupäev) ning
  taotletud karistused (tunnus, halduskaristuse liik, kestus). Kui karistust
  pole, on väljad „—".
- Vastusvormis on vaikimisi „Vastust esitav pädev asutus" ja „Karistuse
  määranud pädev asutus" Kliimaministeerium.
- Vastuse staatuse valikud on „Leitud" ja „Ei leitud".
- „Määratud karistus" plokis on „Karistus määratud" Jah/Ei; Jah puhul
  määratud karistuse liik ning alguse ja lõpu kuupäev, Ei puhul
  „Karistuse määramata jätmise põhjus".

### Vormide täitmiseks vajalikud otsinguandmed on kõigile ametnikele kohe kättesaadavad

- Asutuste kataloog (`GET /v1/organisations`) ei nõua enam `organisation.list`
  õigust, piisab ametniku seansist. Varem jäi näiteks inspektori
  organisatsiooni valik tühjaks, kui kasutaja grupil seda õigust polnud, ja
  vormi ei saanud lõpuni täita.
- Vormilehed ei nõua enam `classifier.read` õigust: vormid loevad
  klassifikaatoreid juba õigusteta `/v1/classifier-values` päringust.
  Klassifikaatori detailvaade ja haldus jäävad oma õiguste taha.

## 2026-09-29

### Koondvormi loomise leht kontrollib nüüd õiget õigust

- Kasutaja, kellel oli `compound_form.write`, kuid mitte
  `foreign_violation_form.write`, nägi töölaual koondvormi alustamise valikut,
  aga valikut vajutades kuvati „Teil puudub ligipääs sellele lehele". Loomisleht
  kontrollis ekslikult välisriigi rikkumise vormi kirjutusõigust. Nüüd nõutakse
  `compound_form.write`. Sama vea parandasime koondvormi „Kinnita" nupul.
  Alamvormide lehed kontrollivad juba oma vormi õigust.

### Töölaud ja menüü

- Töölaua valikud on „Minu vormid" ja „Minu organisatsioonid".
- „Töös olevad koondvormid" ei näita enam avalikustatud koondvorme (ka siis mitte,
  kui mõni alamvorm on veel avaldamata).
- Töölaua nimekirjad näitavad ainult vorme, mida kasutajal on õigus lugeda.
  „Töös olevad vormid" (kõik peale koondvormide) peidetakse täielikult, kui
  kasutajal pole õigust ühtegi sellist vormi lugeda.
- Teavituste menüüpunkt ja päise kelluke on nähtavad ainult `notification.list`
  õigusega kasutajale.

### Koondvormi alamvormide valikud on nähtavad kõigil vahekaartidel

- Lehe all olev „Valitud vormid" nupuriba (valik avatud alamvormide vahel
  liikumiseks) oli seni näha ainult koondvormi üldandmete vahekaardil. Nüüd
  kuvatakse seda ka kõigi alamvormide vahekaartide all, nii koondvormi
  loomisel kui ka täitmisel.

### „Kinnita" nupu vajutamisel leht enam üles ei keri

- Koondvormi ja alamvormide (autojuht, meeskonnaliige, tehnoseisund, ADR,
  veokatkestus) ning ühe vormi lehtede „Kinnita" nupu vajutamisel jääb leht
  samasse kohta, kus kasutaja oli. Salvestamisel ja avalikustamisel keritakse
  leht endiselt üles, et teade oleks nähtav.

---

## 2026-09-28

### Kodanikuna sisselogimisel kuvatakse päises nüüd ees- ja perekonnanimi

- Kui kasutaja logib TARA kaudu sisse ilma LJVIS-i ametniku kontota
  (kodanikuna), kuvas päis seni ainult isikukoodi, kuigi tagasilangemis-
  loogika TARA enda nimeväidetele oli juba varem olemas. Põhjus polnud
  LJVIS2 koodis, vaid TIM-i (autentimisteenuse) seadistuses: nii kohalik
  dev-seadistus kui ka päris-TARA keskkonnad (dev, test, prelive — vt
  ljvis2-devops repo) lugesid nime valelt kohalt
  (`profile_attributes.given_name`/`family_name`), aga TARA ID-tokenis on
  need tipptaseme väljad. Vt ka
  [`docker/tim/tim.yaml`](../docker/tim/tim.yaml) parandust; päris
  keskkondade seadistus parandatakse eraldi ljvis2-devops repos.

### Kasutaja loomisel täidetakse ees- ja perekonnanimi isikukoodi järgi Rahvastikuregistrist

- Kasutaja loomise vormil (Kasutajad → Lisa kasutaja) täidetakse eesnimi ja
  perekonnanimi nüüd automaatselt Rahvastikuregistrist (RR), kui isikukoodi
  väljale on sisestatud kehtiv 11-numbriline Eesti isikukood. Lisaks on
  isikukoodi välja kõrval "Otsi" nupp otsingu käsitsi käivitamiseks, kui
  automaatne täitmine mingil põhjusel ei käivitu. Kasutab sama X-tee RR
  päringut, mida juba kasutab ADR-vormi autojuhi abilise otsing.
- Kui uue kasutaja loomisel sisestati isikukood, mis on juba mõne teise
  kasutaja küljes, kuvati eksitav üldine „päring ebaõnnestus" veateade,
  kuigi taustal tuli täpne põhjus („personal code already exists").
  Nüüd kuvatakse isikukoodi välja all selge teade „Sellise isikukoodiga
  kasutaja on juba olemas", samamoodi nagu teiste väljade valideerimisel.
### Postkasti mallide ja vastuvõtjate seadetes selgemad väljanimed ja teavituse käivitajad

- Halduse „Postkasti mallide ja vastuvõtjate seaded" nimekirjas ja
  detailivaates olid väljad valesti nimetatud: „Teavituse liik" näitas
  tegelikult LJVIS-i sisemist koodi (nt `ncr_violation`), mitte
  eestikeelset nime, ja „Malli tunnus" oli tegelikult Postkast 2.0 malli
  ID. Väljad on nüüd õigesti nimetatud (vastavalt „Ljvis muutuja
  (sisemine)" ja „PK 2.0 id") ning lisandus uus väli „Teavituse liik", mis
  näitab teavituse eestikeelset nime, ja väli „Vormid, kus teavitus
  käivitub", mis loetleb vormid (või „Automaatne", kui teavitus tuleb
  sisenevast ERRU sõnumist, mitte kasutaja avaldatud vormist), kus see
  konkreetne teavituse liik käivitub.

### Äriregistri e-posti otsing tunneb ära ka X-tee reaalse vastuse kuju

- Välisriigi rikkumise kontrollkaardil kuvati vedaja äriregistri e-post
  ikka „e-post äriregistrist määramata", kuigi äriregistris (Ariregister,
  `arireg.detailandmed_v1`) oli email tegelikult olemas. Põhjuseid oli
  kaks: esiteks eeldas parsimisloogika prefiksita väljanimesid (nt
  `sidevahendid`), aga X-tee SOAP->JSON teisendusel on kõik väljad
  `ns1:`-prefiksiga ja mässitud `ns1:detailandmed_v1Response.ns1:keha...`
  ümber; teiseks jäi XTR-i enda HTTP vastuse ümbris (`{"body": ..,
  "headers": ..}`) lahti pakkimata, mistõttu õige X-tee sisu oli tegelikult
  veel üks tase sügavamal. Mõlemad vead koos põhjustasid, et parsimine
  ebaõnnestus alati vaikimisi. Sama loogika toimib ka vedajale saadetavas
  rikkumisteavituses (Postkast 2.0), nii et ka teavitus jõuab nüüd õigele
  aadressile, kui äriregistris email olemas on.

### Admini paigaldusjuhendisse lisatud superadmini loomise juhis

- [`docs/workingdocs/admin-deployment-guide.md`](workingdocs/admin-deployment-guide.md)
  sai uue peatüki "Esimese superadmini loomine": SQL-skript, millega admin
  saab pärast esmast paigaldust luua esimese peakasutaja (koos näidispäringuga
  asutuste koodide vaatamiseks, nt Kliimaministeeriumi leidmiseks).
### Välisriigi rikkumise kontrollkaardil kuvatakse äriregistri e-post ka värske päringu järel

- Kui kasutaja otsis kontrollkaardil äriregistrist ettevõtte (nime või
  registrikoodi järgi), ei laetud vedaja e-posti äriregistrist enam kunagi
  automaatselt — kuvati alati „e-post äriregistrist määramata", isegi kui
  äriregistris email tegelikult olemas oli. Põhjus: e-posti päring käivitus
  ainult varem salvestatud kaardi andmete põhjal, mitte kasutaja värskelt
  valitud ettevõtte järgi. Nüüd laetakse e-post ka kohe pärast äriregistri
  otsingu tulemuse valimist.

### Vedajale saadetava rikkumisteavituse mall uuendatud

- Postkast 2.0 kaudu veoettevõtjale saadetava raske rikkumise teavituse
  ("vedajale-saadetav-teavitus") sisu on täpsustatud: teade sisaldab nüüd
  kontrolli aega ja kohta, kontrollitud sõiduki registreerimisnumbrit ning
  viidet LJVISi veebiaadressile ja ebatäpsuste teatamise kontaktile.

## 2026-09-28

### Tarne kontroll ei peata enam X-tee teenusekirjelduse tõttu

- Automaatne DSL-i kontroll ei käsitle enam X-tee OpenAPI teenusekirjelduse
  näidisvastustes olevaid veakoode (nt „FORBIDDEN") vooviidetena, mistõttu
  tarne ei katke enam valeveaga. Päris katkised vooviited leitakse endiselt.

### Sisselogimine ei jää enam vaikimisi rippuma, kui TARA ei vasta

- Kui TARA autentimisteenus on seadistamata või ei vasta, kuvatakse nüüd
  selge teade „Ei suuda ühenduda TARA'ga" — varem ei näinud kasutaja
  sisselogimisel nuppu vajutades midagi juhtuvat (viga jäi konsooli) ja
  TARA-lt vea tagasitulekul suunati vaikimisi tagasi sisselogimislehele
  ilma põhjuseta, mis nägi välja nagu sisselogimine jääks lõputult ringi
  käima.
### X-tee OpenAPI kirjeldus on nüüd Swaggerile ja turvaserverile loetav

- `/ljvis/xroad/provide/openapi` tagastas seni kirjelduse YAML-tekstina
  Ruuteri `{"response": "…"}` ümbrise sees, mistõttu Swagger UI/Editor ega
  turvaserver ei saanud seda OpenAPI dokumendina lugeda. Nüüd tagastatakse
  kirjeldus ise JSON-objektina.
- Parandatud ErakorralineYVconfirm 400-vastuse näide, kus teate tekstis
  olnud koma lõhkus näiteobjekti.

## 2026-09-25

### Välisriigi rikkumise vormi saatmise logi viga

- Parandatud viga, mille tõttu saatmise logis näidati teavituse taga
  teksti „(error)" vedaja e-posti aadressi asemel — logi kuvas
  saatmisoleku, mitte adressaati.

### Saadetud kirjade tabelis nupp Postkast 2.0 staatuse kontrollimiseks

- Teavitused -> Saadetud kirjad tabelisse lisati nupp „Kontrolli staatust",
  mis küsib kohe Postkast 2.0-lt konkreetse teate saatmisoperatsiooni seisu
  (sama päring, mida taustatöö muidu iga 5 min teeb) — nähtav ridadel, mis
  pole veel „Saadetud" staatuses. Nõuab sama õigust mis uuesti saatmise nupp.

### NCR-ist loodud väliskontrolli kontrollkaardi täitmise viga

- NCR teatest kontrollkaardi loomisel ei kandunud üle „Teate saatnud
  pädeva asutuse nimetus" — väli jäi tühjaks, kuigi NCR teates oli see
  olemas.
- „Teate saatnud riik" on nüüd NCR-ist loodud kaardil lukus, sest
  väärtus tuleb teatest ega ole kasutaja poolt muudetav.

### Vormide parandused: haagise tehnoseisund, autojuhi vedu, NCR-VR loomine

- Parandatud viga, mille tõttu haagise tehnoseisundi kontrollkaardil
  valitud rikkumised (ja muud väljad) ei salvestunud uue koondvormi
  loomisel — haagise registreerimisnumbri muutumine nullis kogu
  alamvormi.
- Parandatud viga, mille tõttu haagisel (või teisel haagisel, kui
  koondvormil on mitu haagist) valitud rikkumine/tulemus jne läks
  tegelikult sõiduki tehnoseisundi kaardile — sõiduki ja haagis(t)e
  vahekaardid on koondvormis kõik korraga DOM-is olemas ja jagasid
  samu välja id/name väärtuseid.
- Autojuhi sõidu- ja puhkeaja vormil valitud „Vedu" (tasuline/oma kulul),
  „Tegevusloa nõudest vabastatud vedu", „Tühisõit" ja kabotaaži
  rikkumised kanduvad nüüd meeskonnaliikme vormile edasi, samamoodi nagu
  veoliik ja veoklass juba varem kandusid.
- NCR teate „Loo välisriigi toimunud rikkumise kontrollkaart" nupp on
  nüüd nähtav juba pärast vastuse salvestamist (mitte alles pärast
  saatmist) — vastuse saab salvestada, seejärel valida kas kontrollkaardi
  loomise või vastuse saatmise, kummas järjekorras soovitakse.

### NCR-vastuse vaade: sissetulnud päring nähtav ka vastates

- NCR teatele vastamisel on nüüd vastuse vormi kohal näha ka sissetulnud
  päringu sisu (teate päis, kontrolli kokkuvõte, rasked rikkumised) —
  varem oli see nähtav alles pärast vastuse saatmist.
- Parandatud ka viga, mis lõi NCR juhtumi lehe JS veaga, kui rikkumisel
  polnud taotletud karistuste loetelu täidetud.

### Transpordiameti kontrollkaardi mitmed parandused

- Märkuste väli on nüüd nähtav ka „Korras" kontrolli tulemuse korral.
- „Ettekirjutus" on ümber nimetatud „Märgukirjaks" ja tõstetud Kontrolli
  tulemuse valikute hulka, vahetult Hoiatuse järele.
- Lisameetmeid (juhtimiselt kõrvaldamine, arest, autoveo katkestamine)
  saab nüüd valida mitu korraga (varem sai valida ainult ühe).
- Autojuhi lähetamisega seotud dokumendikirjed on dokumentide/õiguste
  loetelust eemaldatud — Transpordiamet lähetuse nõudeid ei kontrolli.
  PPA sõidu- ja puhkeaja kontrollvormil on need kirjed endiselt olemas.
- Parandatud viga, mille tõttu Transpordiameti kontrollkaardi
  väljatrükk avas vale (hea maine vormi) faili.
- Kontrollkaardile lisati „Lisa NCR vorm" nupp raske rikkumise (MSI/VSI/SI)
  korral, samamoodi nagu PPA sõidu- ja puhkeaja kontrollkaardil.

## 2026-09-24

### Välisriigi kontrollkaart: teavitused saadetakse avalikustamisel

- „Teavita vedajat rikkumisest" ja tööinspektori teavitus („Saabus
  välisriigi pädeva asutuse ettepanek…") saadetakse nüüd alles kaardi
  **avalikustamisel**. Salvestamine ja kinnitamine ei saada enam midagi.
- Linnuke jääb pärast salvestamist kaardile alles (varem kadus). Kuna märge
  püsib, saadetakse teavitus uuesti ka siis, kui kaarti muudetakse ja see
  uuesti avalikustatakse. Varasemad saatmised on näha ploki all.

### Mootorsõiduki tehnonõuetele vastavuse kontrollvormi väljatrükk parandatud

- Parandatud viga, mille tõttu täidetud mootorsõiduki (ja haagise)
  tehnonõuetele vastavuse kontrollvormi ei saanud üldse printida
  (väljatrükk ebaõnnestus veaga „render_failed"). Põhjus: kontrollitud
  osade loetelu (`partsSummary`) kuju muudeti 2026-09-14 vahetuses
  `{partCode, status}` → `{partCode, checked, hasDefect}`, kuid
  väljatrükiteenus (pdf-creator) jäi endiselt ootama vana `status` välja —
  see puudub tegelikus andmes täielikult, mistõttu väljatrükk lükkas
  tagasi iga täidetud vormi, sõltumata tulemusest või rikete olemasolust.
  Väljatrükk loeb nüüd õiget kuju.
- Parandatud ka viga, mille korral tulemusega „Korras" vormi ei saanud
  printida, kui sellel oli veose kinnitamise (CAA_10) puudus, kuigi see
  märge ei mõjuta alates varasemast muudatusest enam automaatset
  kontrolli tulemust — väljatrükk arvestab nüüd sama erandit.
- Parandatud ka punkti 10 „Veose kinnitamine" rea kuvamine kontrollitud
  osade loetelus väljatrükil — pärast CAA_10/CAA_11 klassifikaatorikoodide
  nimede vahetuse parandust näitas väljatrükk seda rida endiselt valesti
  koodi CAA_11 all ning lisas kontrollitud staatuse eraldi tundmatu reana.

### RSI teate eeltäitmine kontrollkaardilt: veoettevõtja andmed ja juhi nimi

- Tehnoseisundi kontrollkaardilt loodud RSI teatel eeltäidetakse nüüd ka
  **juhi eesnimi ja perekonnanimi** ning **veoettevõtja andmed** ("Veoettevõtja
  või omaniku andmed" plokk) koondvormi ettevõtja andmetelt (nimi, ühenduse
  tegevusloa number, aadress). Seni jäid need alati tühjaks, kahel põhjusel:
  - `build.yml` luges koondvormi ettevõtja aadressi vale väljanime alt.
  - Frontendis arvutati plokkide "avatud/suletud" olek ainult üks kord, enne
    kui teate andmed jõudsid laadida, mistõttu plokid jäid alati kinni ka
    siis, kui andmed olid tegelikult backend'is olemas.
- Veoettevõtja plokk eeltäidetakse ainult siis, kui koondvormil on kõik
  vajalikud väljad täidetud — poolik plokk jäetakse tühjaks, et hiljem
  salvestamine ei nurjuks puuduva kohustusliku väljaga.

### Desktop-teavituse saajad valitavad kasutajate kaupa

- Halduses „Postkasti mallide ja vastuvõtjate seaded" saab nüüd desktop-kanali
  (in-app) teavituse liikidele (nt „ncr_violation") valida konkreetsed
  kasutajad, kes seda teavitust näevad — lisaks senisele õiguspõhisele
  (`required_permission`) filtreerimisele. Saajad otsitakse nime järgi ja
  valik kehtib kohe uutele teavitustele.
- Varem loodud teavituste saajate ring jääb muutumatuks ka siis, kui
  haldusseadistust hiljem muudetakse — saajad tardistatakse teavituse
  loomise hetkel.
- Parandatud: „NU sobimatusteated" puudus halduse „Postkasti mallide ja
  vastuvõtjate seaded" nimekirjast täiesti, seega ei saanud sellele
  desktop-teavitusele varem konkreetseid saajaid määrata.

### Vedaja teavituse e-posti aadress ei leitud äriregistri päringust

- Parandatud viga, mille tõttu vedajale teavituse saatmisel jäi e-posti
  aadress leidmata isegi siis, kui äriregistri (arireg.detailandmed_v1)
  detailandmete päring selle sisaldas: sidevahendite hulgast otsiti kirjet
  liigiga „POST" (postiaadress), mitte „EMAIL".

---

## 2026-09-23

### RSI teade: ERRU mitteläbimise põhjused ja täielik väljatrükk

- Uus klassifikaator **RSI kontrollitud punktid ja mitteläbimise põhjused**
  (`RSI_FAILED_REASON`, direktiivi 2014/47/EL II ja III lisa): 12 kontrollpunkti
  ja 476 ERRU mitteläbimise põhjust koos lubatud hinnangutega (väheoluline,
  oluline, ohtlik). RSI teade ei kasuta enam riiklikku tehnoseisundi
  kontrollkaardi klassifikaatorit.
- Plokk **„Kontrollitud punkt"**: iga punkti real märkeruudud „Kontrollitud" ja
  „Ei vasta nõuetele"; viimane avab rea all punkti kõigi põhjuste tabeli, kus
  hinnangu märkeruut on ainult lubatud hinnangute juures. Nõuetele
  mittevastaval punktil peab olema vähemalt üks põhjus.
- ERRU-sse saadetakse nüüd kehtivad koodid (`itemType`, `failedReason`,
  `failedAssessment`). Vanas vormingus või põhjuseta teadet ei saadeta.
- Kontrollkaardilt eeltäitmisel täidetakse ainult punktide olek; kontrollkaardi
  rikked kuvatakse vihjena.
- Saadetud ja saabunud teadete vaates kuvatakse kontrollitud punktid ja valitud
  põhjused.
- **Väljatrükk**: alati kõik 12 punkti ja kogu põhjuste tabel märkeruutudega
  (vana süsteemi vormi eeskujul); parandatud tekst „Keelamine või piiramine".
- Saatmata RSI mustandid (vanas vormingus) kustutati.

### Välisriigi kontrollkaardi loomine NCR teate pealt ebaõnnestus

- "Loo kontrollkaart" NCR teate vaates andis vea: kaart loodi, kuid NCR
  teatega sidumine (`erru/ncr/append-vr-link.sql`) lükati tagasi, sest
  kaardi võti saadeti arvuna, parameeter oli aga deklareeritud stringina.
  Parameeter on nüüd `type: integer`, nagu teistel `::BIGINT` ID-del.

### Välisriigi kontrollkaart: eraldi "Teavita tööinspektorit" linnuke eemaldatud

- Teavituste plokis on taas kaks linnukest. Tööinspektori teavituse tellib
  linnuke "Saabus välisriigi pädeva asutuse ettepanek vedaja kontrollimiseks.
  Edasta teavitus tööinspektorile." — teavitus saadetakse salvestamisel.
- Kui linnuke märgitakse juba uue kaardi esimesel salvestusel, jääb teavitus
  ootele ja saadetakse järgmisel salvestusel või kinnitamisel (loomise hetkel
  teavitusi ei saadeta).

### RSI teade: rikete valik õiges järjekorras

- Kontrollitud osa rikete valikus kuvati rikked vale (tagurpidise)
  järjekorras, sest need tulid andmebaasi sisestusjärjekorras. Rikked on
  nüüd sorteeritud koodi järgi (0.1, 0.2, …, 6.2.9, 6.2.10), nagu tehnilise
  kontrolli vormil.

### Dokumentatsioon: võrguühendused NetworkPolicy jaoks

Lisatud dokument „Võrguühendused (NetworkPolicy)", mis loetleb kõigi
komponentide sisse- ja väljaminevad ühendused (pordid, välised sihtkohad
keskkonniti, AWS-i Security Group'ide reeglid) Kubernetes NetworkPolicy'de
ehitamise alusena.

### erru.ncr_message: append-only mustri rikkumise parandus

`erru/ncr/update-vr-link.sql` tegi NCR-teate ja sellest loodud välisriigi
kontrollkaardi sidumisel otse `UPDATE erru.ncr_message`-l, kuigi tabel on
dokumenteeritud INSERT-only snapshot-tabelina (UPDATE/DELETE keelatud, vt
`20260816100000-initial-erru-ncr.sql`). Asendatud `erru/ncr/append-vr-link.sql`-ga,
mis lisab uue snapshoti, kandes kõik väljad muutumatult edasi peale
`linked_foreign_violation_form_key`. Kasutajale nähtavat käitumist ei muuda.

### Autojuhi ja meeskonna liikme sõidu- ja puhkeaja nõuete kontroll

- Akordioni pealkiri "Sõidu- ja puhkeaja nõuete täitmine" nimetati ümber
  "Sõidu- ja puhkeaja nõuete kontroll" (nii autojuhi kui meeskonna liikme
  sõidu- ja puhkeaja vormil).
- Andmeväli "Rakendatakse" / "Ei rakendata" / "Ei kontrollitud" on nüüd
  kohustuslik täita. Välja juurde lisati selgitav tekst koos punase
  tärniga.

---

## 2026-09-22 (parandus)

### Ajutine NCR->välisriigi kontrollkaart testandmestiku changelog eemaldatud

Eemaldati liquibase migratsioonifail (`20261124100000-erru-ncr-foreign-transfer-test-fixtures`),
mis lisas viis ajutist testrida (`TEST-NCR-TRANSFER-01`...`05`) ERRU NCR
teadete loendisse. Juba rakendunud testkeskkondades **jäävad testread
alles** — see pole tootmisandmestik, andmete eemaldamine polnud vajalik.
Eemaldamise mõte on ainult see, et see changeset ei rakenduks enam
liquibase kaudu ühelgi uuel/värskel andmebaasil (nt uus keskkond, CI).
### Liquibase: NU väljamineva teate migratsiooni checksum-viga

PR #415 muutis otse juba rakendunud migratsiooni
(`20261117121000-erru-nu-exchange.sql`) sisu, mis rikkus liquibase
kontrollsumma valideerimise igas keskkonnas, kus see migratsioon oli
juba käivitunud (`Validation Failed: check sum ... was: X but is now: Y`).
Taastati migratsiooni algne (juba rakendunud) sisu ning PR #415 tegelik
sisuline muudatus toodi uue, eraldiseisva migratsioonina
(`20261124140000-erru-nu-align-outgoing-fields`), mis kasutab
`CREATE OR REPLACE FUNCTION` — turvaliselt korduvkäivitatav nii
värsketel kui juba migreerunud andmebaasidel. Kasutajale nähtavat
käitumist see ei muuda (funktsioonide lõpp-tulemus jääb samaks, mis
PR #415 pärast).

---

## 2026-09-22

### Välisriigi kontrollkaart: teavituse saatmise ja rikkumiste sanktsioonide korrektuurid

Eilse (2026-09-21) rikkumisepõhise sanktsiooni ja teavituse saatmise
muudatuse (vt allpool) koodiülevaatusel leitud parandused:

- Rikkumise oma sanktsioon (violations[].sanctionCode) on nüüd täidetav
  ja **muudetav ka pärast kaardi salvestamist** — see ei blokeeri enam
  lihtsat salvestamist, kui see on veel täitmata (nt NCR-ilt üle kandunud
  read, kus sanktsiooni ei suudetud automaatselt tuvastada). Iga rikkumise
  sanktsioon on kohustuslik **enne kinnitamist ja avalikustamist**.
- Teavituse saatmine (vedaja/tööinspektor) ei käivitu enam kaardi ESIMESE
  salvestamise (loomise) hetkel — see on liiga varajane, andmed on veel
  läbi vaatamata. Teavituse saab (uuesti) märkida ja saata alates
  järgmisest salvestusest või kinnitamisel.
- Ka **kinnitamine** (mitte ainult salvestamine) käivitab nüüd teavituse
  saatmise, kui linnuke on märgitud — varem läks "Teavita tööinspektorit"
  linnuke kinnitamisel kaotsi ja "Teavita vedajat" linnuke jäi kinnitamisel
  DB-sse märgituks ilma, et teavitus kunagi väljuks.
- Äriregistri e-posti otsingu ebaõnnestumisel (nt X-tee ajutine tõrge)
  logitakse teavituse saatmiskatse nüüd korrektselt "ebaõnnestunud" reana
  (varem kadus katse jäljetult).
- Prinditaval kontrollkaardil (PDF) näidatakse rikkumiste koode taas
  loetavalt (varem, rikkumiste uue struktuuri tõttu, kuvati toores
  Python-objekti tekstivorming); igale rikkumisele lisati prinditud
  vaates ka selle oma sanktsioon, kui see on määratud.

---

## 2026-09-21

### Ajutine NCR->välisriigi kontrollkaart testandmestik (eemaldatakse eraldi PR-iga)

- ERRU NCR teadete loendisse lisati **viis ajutist testrida** (`business_case_id`
  prefiksiga `TEST-NCR-TRANSFER-01`...`05`), et klient (RS) saaks testida
  andmete ülekandumist sissetulevast NCR teatest genereeritavale välisriigi
  kontrollkaardile. Read on tähistatud kommentaariga migratsioonifailis kui
  **ajutised** ja need **tuleb eemaldada eraldi rollback-PR-iga peale
  kliendipoolse testimise lõppu**, enne kui need reaalsesse tootmisandmestikku
  jõuavad (need EI ilmu ise kunagi tavakasutajale kättesaadavana, ent ei sobi
  jäädavaks andmestikuks).

### Välisriigi kontrollkaart: rikkumisepõhine "Kontrolli tulemus" + NCR andmeülekanne

- Kontrollkaardil saab nüüd igale valitud EL 1071/2009 rikkumisele (MSI/VSI/SI)
  märkida **oma sanktsiooni ja soovitatud meetme**, mitte ainult üht üldist
  "Kontrolli tulemust" kogu kaardi kohta. Üldine "Kontrolli tulemus" jääb
  kasutusele fallback'ina, kui rikkumisi ei valitud.
- "Loo kontrollkaart" (NCR teate põhjal) täidab varasemast oluliselt rohkem
  välju automaatselt: rikkumised (koos tuvastatud sanktsiooniga, kus võimalik),
  kergemate rikkumiste arv ja kontrolli koha riik. Varem läks NCR-i rikkumiste
  info genereerimisel täielikult kaduma.
- **Kontrolli koha riik** on nüüd kohustuslik väli ja täitub/lukustub
  automaatselt teate saatnud riigi järgi.
- Haldusametniku sisevaates parandati kaardi lugemisel puudu olnud
  väljade (lisasanktsioonid, haldusmenetluse plokk) kadumist mõne
  vaate juures.
- Andmeanalüütikasse (Tableau) lisati rikkumisepõhine detailvaade.
- **Lahtine koht:** NCR-i karistusliigi koodide (101/102/201–204/301–307)
  täpne vastavus kohalikele sanktsioonikoodidele on praegu provisoorne
  (kommenteeritud koodis) ja vajab kliendi/RS kinnitust.

### Vormil "KLIM selgitustaotluse kuupäev" -> "Selgitustaotluse kuupäev"

- Väljasilt lühendatud kliendi soovil, andmevälja ega loogikat ei muudetud.

### Teavituste plokk tõsteti haldusmenetluse plokist ette

- Välisriigi kontrollkaardil kuvatakse "Teavitused" plokk nüüd enne
  haldusmenetluse plokki.

### Teavituse saatmine salvestamisel, korduvalt, koos saatmise ajalooga

- Vedaja ja tööinspektori teavitamine käivitub nüüd **vormi salvestamisel**
  (varem alles avalikustamisel, ja ainult üks kord). Teavituse saab
  hiljem andmete muutumisel uuesti saata, märkides linnukese ja
  salvestades vormi uuesti — märkeruut ei jää enam püsivalt märgituks/lukku.
  Teavituste plokis kuvatakse ka varasemate saatmiste ajalugu (kuupäev + staatus).
- Lisandus eraldi "Teavita tööinspektorit" märkeruut, mis on eraldiseisev
  faktiväljast "Saabus välisriigi pädeva asutuse ettepanek".

### Äriregistri e-post kontrollkaardil

- Vedaja nime kõrval kuvatakse nüüd äriregistrist pärit e-posti aadress
  (või teade, et see puudub).
- Äriregistri päringud (nii teavituse saatmisel kui uuel e-posti väljal)
  käivad nüüd ühtse, juba varem logitud tee kaudu, et X-tee integratsioonilogi
  kajastaks kõiki päringuid usaldusväärselt.

### Kinnitamisel enam lehte üles ei keri

- Vormi kinnitamisel jääb vaade sinna, kus kasutaja parasjagu on — varem
  kerinud lehe automaatselt üles. Salvestamisel ja avalikustamisel käitumine
  ei muutunud.

### CronManageri ajastatud taustatööd (teavituste staatuse sync, YV kehtivuse sync jt) ei käivitunud alates 31. augustist

- Kõik CronManageri ajastatud tööd (teavituste staatuse sync, YV kehtivuse
  sync, riskiskoori ümberarvutus, e-toimiku otsuste sync'id, aegunud
  kasutajate deaktiveerimine, ERRU NCR automaatne saatmine) kutsusid
  Ruuter.internal'it `curl`-käsuga, mis eeldas käsurea `${VAR}`- ja
  `||`-loogikat — ent CronManager täidab käsu ilma shell'ita, mistõttu
  muutuja jäi asendamata ja `curl` üritas iga kord ühenduda vigase
  aadressiga, ebaõnnestudes 100% käivitustest (nähtav ka logides kui
  "exit 6"). Praktikas tähendas see, et ükski neist taustatöödest polnud
  31. augustist saati reaalselt Ruuter.internal'it kutsunud. Tööd
  kasutavad nüüd CronManageri sisseehitatud HTTP-tüüpi (nagu algselt
  kavandatud) ja käivituvad taas korrektselt.

### Riskitaseme arvutuse salvestusvead on nähtavad

- Ettevõtte riskitaseme arvutus kontrollib nüüd nii arvutatavate ettevõtete
  valiku kui ka tulemuse andmebaasi salvestamise vastust. Varem tagastas
  sisemine teenus salvestusvea korral eksitavalt HTTP 200 ning nii
  avalikustamine kui ka öine töö lugesid ebaõnnestunud arvutuse edukaks.
- Kontrollkaardi avalikustamine ise jääb riskitaseme järeltegevuse ajutisest
  ühendusveast sõltumatuks.

### X-tee OpenAPI kirjeldus on nüüd turvaserverile otse kättesaadav

- Turvaserver saab nüüd LJVIS2 pakutavate X-tee teenuste OpenAPI 3.0
  kirjelduse tõmmata otse teenuse URL-i pealt (`/ljvis/xroad/provide/openapi`)
  ja seda automaatselt värskendada, ilma et faili tuleks käsitsi turvaserveri
  admin liidesesse üles laadida. Vt [00-xtee-teenused-publikatsiooni-juhend.md §4.8](xtee/00-xtee-teenused-publikatsiooni-juhend.md#48-openapi-kirjelduse-registreerimine-turvaserveris).

### Mõnes keskkonnas ei saanud valida suurt osa sõidu- ja puhkeaja rikkumistest

- Sõidu- ja puhkeaja kontrollis oli mõnes keskkonnas 53 rikkumisliigil
  (sh Rooma I, kõik 7 autojuhi lähetamise koodi ja kogu sõiduaegade
  rikkumiste haru) raskusastme valik täiesti puudu — Rooma I puhul kadus
  seetõttu terve "Lisa" nupp/märkeruut, teistel jäi "Vali" rippmenüü
  halliks. Nende rikkumisliikide raskusastme kirjed polnud klassifikaatoris
  kunagi tekkinud (sama viga, mida 20261016100000 parandas 16 teise
  rikkumisliigi jaoks, kuid mille loend nende 53 jaoks lühike jäi). Lisati
  migratsioon, mis loob puuduvad kirjed õige koodi ja raskusastmega
  kõigis keskkondades, kus need seni puudu olid.
- Lisaks parandati 12 juba olemasoleva rikkumisliigi (mh RIKKED_01,
  TOOKORRALDUS_01, ANDMETE_ESITAMINE_05–07) raskusaste, mis oli
  2016/403 I lisaga joondamata jäänud, kuna need kirjed lisandusid
  klassifikaatorisse alles pärast eelmist joondusmigratsiooni.

### Koondvormi tehnokontrollkaardit ei saanud salvestada, kuigi sõiduki osa oli märgitud

- Koondvormis (nt sõidukijuht + sõiduki tehnokontroll) ei saanud salvestada,
  kuigi vähemalt üks sõiduki osa/sõlm oli tehnokontrolli plokis "Kontrollitud"
  või "Mittevastav" märkega — vormil kuvati ekslikult "Salvestamiseks peab
  olema vähemalt üks sõiduki osa või sõlm kontrollitud", ehkki see tingimus
  oli tegelikult täidetud. Valideerimisreegel kontrollis vananenud andmevälja,
  mida enam ei kirjutata; nüüd kontrollib õigeid välju ja salvestamine töötab.

### Mootorsõiduki/haagise tehnokontrollkaardi veo katkestamise märget ei saanud eemaldada

- "Autovedu on katkestatud" märkeruutu (kuvatakse Sõidukeelu valimisel) sai
  ainult sisse lülitada — väljalülitamiseks kasutatud märke sisse polnud
  võimalik enam kunagi eemaldada. Sama viga oli ka AutoVS § 51³ lisameetme
  märkeruudul. Mõlemad on nüüd tavaliselt sisse/välja lülitatavad.
- Sama märkeruudu tekst ei kordu enam kahel real (pealkiri ja märkeruudu
  enda tekst olid identsed) — jääb alles ainult märkeruudu ees olev rida.

### Tehnokontrollkaardile lisandus "Muu meede"

- Kui punkti 10 (veose kinnitamine) all on VO/OV/EOV rike, ei tõsta see
  automaatselt kontrolli tulemust erakorralisele tehnoülevaatusele ega
  sõidukeelule (kuna see on veose, mitte sõiduki enda rike) — tulemuseks
  jääb "Tehniliselt korras". Sellise rikke kõige sagedasem meede on siiski
  väärteomenetlus või veo katkestamine, mistõttu lisandus "Kontrolli
  tulemus" plokki Sõidukeelu rea alla omaette märkeruut "Muu meede" —
  selle sisselülitamine eemaldab "Tehniliselt korras" märke ja avab
  väärteomenetluse ning veo katkestamise andmeväljad täitmiseks, mõjutamata
  ise kontrolli tulemuse salvestatud väärtust.

### Autojuhi "Tühisõit" ja "Tegevusloa nõudest vabastatud vedu" ei kandunud meeskonnaliikme vormile

- Veo liik ja veoklassid kanduvad autojuhi sõidu- ja puhkeaja kontrollvormilt
  meeskonnaliikme vormile juba automaatselt, kuid "Tühisõit" ja "Tegevusloa
  nõudest vabastatud vedu" märked jäid kandmata — andmebaasipäring, mis
  meeskonnaliikme vormi salvestamisel need väljad autojuhi vormilt üle
  võtab, ei hõlmanud neid kahte välja. Nüüd käituvad kõik neli välja
  (veo liik, veoklassid, tühisõit, tegevusloa nõudest vabastatud vedu)
  ühtemoodi.

## 2026-09-20 (jätk)

### ATP kokkuleppe nõuete kontroll ei ole enam alati nähtaval eraldi kaardina

- Autojuhi ja meeskonnaliikme sõidu- ja puhkeaja kontrollvormil oli "ATP
  kokkuleppe nõuete kontroll" alati (ka enne tulemuse valimist) nähtaval
  eraldiseisva kaardina, jättes mulje, et see on iga kontrolli juures
  oluline teema — tegelikult on tegu erandliku ja harva kasutatava
  kontrolliga. Autojuhi vormil on see nüüd teise pealkirjana olemasoleva
  "Andmed sõiduki massi ja mõõtmete ning ATP kokkuleppe nõuetele
  vastavuse kohta" akordioni sees (mis juba ATP-d nimetab); meeskonnaliikme
  vormil, kus massi/mõõtmete plokki pole, jäi see omaette tagasihoidlikuks
  akordioniks. Mõlemad ilmuvad nüüd alles pärast tulemuse valimist, nagu
  teisedki rikkumiste plokid.
- "Jah"/"Ei" valikuga raadionupp asendati ühe märkeruuduga ("ATP lepingut
  on rikutud") — "Ei" vastust ei kasutatud kunagi. Märkeruut täitub nüüd
  ise, kui ametnik sisestab rikkumise kirjelduse (ja tühjeneb koos
  kirjeldusega, kui see kustutatakse), nii ei pea mõlemat eraldi märkima.

## 2026-09-19

### Autojuhi sõidu- ja puhkeaja kontrollvorm: kabotaažrikkumised nüüd NCR-teates, haagise tehnoülevaatuse rikkumine taas valitav, TRAM-spetsiifilised kirjeldused PPA vormilt eemaldatud

- Kontrollvormil valitud kabotaažveo rikkumised (VSI869-871 veoseveol,
  VSI872-873 sõitjateveol) ei jõudnud kunagi NCR-teate raske rikkumise
  loetellu (`seriousInfringements[]`) — `forms.derive_sp_erru_points()`
  arvestas ainult viie sõidu-/puhkeaja direktiivi rikkumiste välju, mitte
  `cabotage_violations` veergu. Lisaks pandi sõitjateveo kabotaažrikkumise
  valimisel süsteemselt valele klassifikaatorile (veoseveo omale) — nii
  jäi sõitjateveo rikkumise raskusaste (severityCode) alati määramata.
  Mõlemad parandatud: `derive_sp_erru_points()` sai uue
  `violations_cabotage` parameetri ja UI valib nüüd veoliigile vastava
  klassifikaatori. Ühtlasi kuvatakse iga kabotaažrikkumise märkeruudu
  ees nüüd ERRU kood ise (nt "VSI869"), varem näidati koodi asemel
  ainult raskusastet ("VSI").
- "Dokumendi või õiguse kontroll" plokis ei saanud "Haagise
  tehnoülevaatus" valikule kunagi rikkumist (MSI301) märkida — sama
  ERRU kood MSI301 esineb klassifikaatoris kahe erineva vanemkirje all
  (mootorsõiduki ja haagise tehnoülevaatus) ning klassifikaatoripäringu
  dedubleerimine `code` järgi kustutas teise esinemise. Andmete
  laadimine viidi selles kohas üle dedubleerimata loendile.
- Sõidu- ja puhkeaja rikkumiste (sh Rooma I ja autojuhi lähetamise)
  valimine ei töötanud osadel juhtudel üldse — "Vali" rippmenüü oli
  hall ja klõpsamatu. Põhjus oli sama `getByCode()` dedubleerimise viga:
  `DRIVING_VIOLATION` klassifikaatoris on (endiselt) mõni level-3 rida,
  kus mitu erineva vanemaga kirjet jagavad sama koodi (nt bare `'MI'`
  kolmel real, mille lisas 2026-10-16 migratsioon — täpselt sama viga,
  mis varem juba korra parandati). Kuna klassifikaatori väärtuste
  loendil pole serverist garanteeritud järjekorda, "võitis" dedup-lahingu
  erinevates keskkondades erinev kirje — sama andmetega toimis kohalikus
  arvutis, aga mitte dev-keskkonnas. Parandatud kahes kihis: (1) kolme
  jäänud dubleeriva `'MI'` koodi unikaalseks nimetamine (nagu varasemad
  analoogsed parandused), (2) `DRIVING_VIOLATION` ja `DOC_RIGHT_CHECK`
  laadimine viidi PPA vormil ja TRAM kontrollkaardil üle dedubleerimata
  loendile, et ükski tulevane sama viga enam midagi vaikimisi ei kustutaks.
- Rooma I ja autojuhi lähetamise nõuete akordionite sisse tekkis lisaks
  õigele akordioni pealkirjale ka ModalResultSection'i enda sisemine
  pealkiri "Sõidu- ja puhkeaja nõuete rikkumised" — vale ja üleliigne,
  sest õige pealkiri oli juba akordionil endal. Peidetud mõlemal need
  sisemised pealkirjad ära.
- Rooma I lepingu rikkumine (üks ainus VSI874 kirje) nõudis varem "Lisa"
  nupu, rippmenüü ja modaali kaudu valimist nagu mitme valikuga
  rikkumiste puhul. Nüüd kuvatakse see kohe akordioni avades ühe
  märkeruuduna koos ERRU koodiga (nt "VSI874") — pole enam vaja klõpsata
  läbi mitme sammu ühe rikkumise jaoks. Autojuhi lähetamise nõuete
  akordion (8 rikkumist) jäi endise Lisa-nupu/modaali loogika juurde.
- Rikkumise (MSI/VSI/SI/MI) valimisel kuvati varem paksus kirjas ainult
  raskusaste ("VSI"), mitte tegelik ERRU kood — nii rippmenüü valikutes,
  märkeruutude siltidel kui ka valitud rikkumiste kokkuvõttes. Nüüd
  näidatakse kõikjal otse koodi (nt "VSI800"), mis on ka see väärtus,
  mis kandub NCR-teatesse.
- PPA sõidu- ja puhkeaja kontrollvormile olid "Muud dokumendid" alla
  tekkinud Transpordiameti liiniveo-spetsiifilised rikkumiste kirjeldused
  (vedaja nimi/kaubamärk sõidukil, liini number/nimetus, sõiduplaanist
  kinnipidamine jm), mis kuuluvad ainult TRAM kontrollkaardile. Need on
  nüüd PPA vormil peidetud, TRAM kontrollkaardil jäävad muutumatult alles.

### Vedaja e-posti otsingu äriregistripäring jõuab nüüd X-tee logisse

- Välisriigi rikkumise vormi avalikustamisel ("Teavita vedajat rikkumisest")
  otsitakse vedaja e-post äriregistrist (XTR `ar/detailandmed_v1`) — see
  päring läks siiani otse XTR-i, ilma et sellest jääks jälge
  "eToimiku X-tee logid" haldusvaatesse, erinevalt samale teenusele juba
  varem loodud logivast otsingu-lõpp-punktist.
- Nüüd logitakse see päring (õnnestumine, viga ja katkenud ühendus eraldi)
  X-tee integratsioonilogisse koos tegeliku äriregistri vastusega, et
  vedaja e-posti tuvastamise vigu (nt vale kontaktandmete kirje valimine)
  saaks otse haldusvaatest diagnoosida.

## 2026-09-18

### Vedaja teavituse ebaõnnestunud aadressi otsing jääb nüüd Teavituste vaatesse nähtavale

- Välisriigi rikkumise vormil "Teavita vedajat" märkeruudu saatmiskäik
  (foreign-violation-form) otsis vedaja e-posti äriregistrist ja saatis
  Postkast 2.0 teavituse ainult siis, kui aadress leiti — kui äriregistri
  päring ebaõnnestus või sealt e-posti ei leitud, jäeti Postkasti saatmise
  teenus (`send-postkast.yml`) üldse kutsumata. Kuna just see teenus loob
  `notifications.outbound_log` kirje, ei tekkinud sellisel juhul mitte
  mingit jälge — ebaõnnestunud katse oli täiesti nähtamatu, ka Teavituste
  haldusvaates.
- Nüüd kutsutakse `send-postkast.yml` alati, ka siis kui aadressi ei
  leitud või äriregistri päring ise ebaõnnestus (tühja `recipient_email`-ga)
  — teenus tuvastab vigase/puuduva aadressi ise ja loob veakirje
  (`status: error`, põhjusega), mis on nüüd Teavituste vaates näha.

### Tööinspektsiooni kontrollakti kinnitamine ei ole enam rikkumiste korral blokeeritud

- Tööinspektsiooni kontrollaktil oli ainsa vormina serveripoolne reegel,
  mis keelas akti kinnitamise (`edit/confirm`) täielikult, kui aktil oli
  ühtegi rikkumist — vastav tõrge (`violations_present_requires_e_toimik_publish`)
  viitas, et selliste aktide avaldamine käib e-toimiku kaudu, kuid see
  integratsioon on veel tegemata. Sisuliselt jäi see piirang unustatud
  vahepealseks seisundiks, mitte kavatsuslikuks käitumiseks, ja erines
  kõigist teistest kontrollvormidest (nt TRAM kontrollkaart), kus
  rikkumistega akti saab vabalt kinnitada.
- Nüüd viidud kooskõlla TRAM kontrollkaardi mustriga: rikkumiste-värav
  eemaldatud nii `edit/confirm.yml`-ist kui haldusliidese
  kinnitamis-/avaldamisnuppude loogikast. Rikkumistega akti saab nüüd
  kinnitada ja seejärel kas käsitsi avaldada või lasta e-toimikul
  automaatselt avaldada, samamoodi nagu teistel vormidel.

### Postkasti mallide ja vastuvõtjate seaded: uus Haldus-vaade

- Postkast 2.0 malli tunnused ja tööinspektori vastuvõtja e-post olid
  seni serveri keskkonnamuutujatena (constants.ini / Kubernetes
  ConfigMap) — muutmiseks oli vaja uut väljalaset. Kui keskkonnamuutuja
  jäi seadistamata, ei saanud teavitus üldse teele (X-tee logisse ei
  jõudnudki midagi, mistõttu tõrkeotsing oli keeruline).
- Nüüd on need seadistused **Haldus → "Postkasti mallide ja vastuvõtjate
  seaded"** vaates muudetavad ilma väljalaset ootamata: iga teavituse
  liigi (nt "labor_foreign_proposal") malli tunnus, vaikimisi
  vastuvõtja e-post, keel ja olek. Muudatus salvestub uue kirjena
  (ajalugu säilib), mitte üleskirjutusega.
- `docs/pk2-templates/README.md` ja malli JSON-failid uuendatud: malli
  loob PK 2.0 haldusliidese ligipääsuga kolmas osapool (LJVIS2 ühendub
  Postkastiga ainult X-tee kaudu, mitte haldusliidese API-t pidi), ja
  JSON-failid on nüüd otse haldusliidesesse üleslaaditavad.

### Välisriigi rikkumise kaart: "Teavita vedajat" saadab nüüd tegelikult Postkasti

- Avalikustatud välisriigi rikkumise kaardil oli "teavita vedajat" märkeruut
  olemas ja salvestus andmebaasi, aga selle märkimine ei saatnud kunagi
  midagi Postkast 2.0-le — funktsioon jäi pooleli, kuna puudus vedaja
  e-posti aadress.
- Nüüd, kui märge lülitatakse sisse avalikustatud vormil, otsitakse vedaja
  e-post äriregistrist (arireg/detailandmed) ja saadetakse leidmise korral
  Postkasti kaudu teavitus (`carrier_violation` liik, mis oli andmebaasis
  juba ette valmistatud, aga kunagi kasutusele võtmata). Kui e-posti ei
  leita või äriregister/Postkast ei vasta, jääb märge lihtsalt salvestatuks
  ilma teavituseta (best-effort, ei blokeeri vormi salvestamist).

### ERRU saatmiste logi: täisvastus mitte kokkuvõte (ka tõrke korral)

- `erru/cgr/send`, `erru/cgr/resend`, `erru/ctud/send` ja `erru/rsi/send`
  kirjutasid X-tee integratsioonilogisse (`xroad.xroad_integration_log.
  response_xml`) senini vaid tuletatud kokkuvõtte (`{received, count}`),
  mitte ERRU/XTR-i tegelikku vastust. Nüüd kirjutatakse sinna täisvastus
  (samamoodi nagu `erru/nu/send` juba tegi), et tõrkeotsingul oleks
  reaalne sisu näha, mitte platsholder.
- Sama puudujääk oli ka tõrke harul (kõigi viie ERRU saatmise, sh
  `erru/nu/send`): ebaõnnestunud päringu puhul jäi `response_xml` alati
  tühjaks stringiks, isegi kui ERRU/XTR vastas veakehaga (nt 4xx koos
  veakirjeldusega). Nüüd salvestatakse ka tõrke korral tegelik vastuse
  sisu, kui see olemas on — tühi string jääb ainult siis, kui vastust
  üldse ei tulnud (nt transpordi tõrge).

### Kontrollvormide täiendused (tehnoseisund, sõidumeerik, koondvorm)

- **Tehnoseisundi kontrollkaart** (mootorsõiduki ja haagise, PPA ja TRAM) —
  punkt 10 "Veose kinnitamine" (CAA_10) mis tahes VO/OV/EOV märge ei lülita
  enam automaatselt sisse erakorralist tehnoülevaatust ega sõidukeeldu. Veose
  paigutamise/kinnitamise/katmise rikkumine on eraldiseisev ja ei tohi
  mõjutada sõiduki tehnoseisundi tulemust.
- **Koondvormi sõidukijuhi andmed** — eemaldatud isikukoodist automaatselt
  sünniaja tuletamine. Varasemalt jäi sünniaeg muutumatuks, kui täitja
  parandas eksitud isikukoodi. Sünniaeg täidetakse nüüd ainult "Otsi"
  nupuga rahvastikuregistrist (Eesti isikukoodi korral) või käsitsi
  (välisriigi juhi korral).
- **Autojuhi ja meeskonnaliikme sõidu- ja puhkeaja kontrollkaart** (PPA ja
  TRAM) — sõidumeeriku ossa lisatud uus rida "Kontrollitud päevade arv" alla:
  märkeruut "Andmed sõidumeerikust või juhikaardilt alla laadimata (teade
  Tööinspektsioonile)" ja selle alla sõidumeeriku märkuste väli.

### Tööinspektsiooni kontrollvorm — rikkumised ja väärteomenetlus

- **Rikkumiste osa** täielikult ümber tehtud: senise puuduliku loetelu asemel
  uus, Tööinspektsiooni järelevalvet silmas pidav rikkumiste klassifikaator
  kahe pealkirja all — "Sõidu- ja puhkeaja rikkumised" ning "Ühenduse
  tegevusloa ja juhitunnistuse rikkumised". Iga rikkumise juures on nüüd
  tunnivahemik, mis määrab raskusastme (MSI/VSI/SI/MI), ja vastav ametlik
  ERRU kood. Kirjeldused on Tööinspektsiooni kontekstile omased, mitte
  üle võetud PPA autojuhi sõidu- ja puhkeaja kontrollvormilt.
- Rikkumiste tabelis kuvatakse valitud rea raskusaste ja vahemik (nt "SI —
  10 h ≤ … < 11 h"), samas stiilis mis PPA sõidu-puhkeaja kontrollkaardil.
- **Väärteomenetluse plokk** — lisatud uus alajaotus "Andmevahetuskihi
  päringuga sisestatavad andmed (x-tee)" väljadega "Jõustunud otsus" ja
  "Menetluse lõpetamise alus". Need täidetakse automaatselt öise e-toimiku
  päringu tulemusel (kui väärteomenetluse viitenumber on täidetud) ning
  kontrollkaart avalikustatakse automaatselt niipea, kui jõustunud otsus
  leitakse.

### Haldus > eToimiku X-tee logid: kõigi teenuste vaade

- Lehe kohale lisatud lüliti-tekst "Näidatakse eToimiku / kõiki X-tee
  logisid" — klõps sildil ("eToimiku" ↔ "kõiki") lülitab, kas nimekirjas
  näidatakse ainult eToimiku päringuid (endine vaikekäitumine, filtreeritud
  `service_code LIKE 'etoimik.%'`) või kõiki `xroad.xroad_integration_log`
  kirjeid (nt ka ERRU CGR/NU saatmiste transpordivead), staatusfiltrit
  eirates.
- Rea staatusesilt: kui kirjel puudub eToimikule omane `result_status`
  (nt ERRU read), näidatakse nüüd üldist "Õnnestus"/"Vigane" märgistust
  `success` välja põhjal, mitte alati "Vigane".
- "Kõiki" vaates on tabelis lisaks uus "Teenus" veerg (`service_code`) —
  eToimiku-vaates on see alati sama väärtus ja seega peidetud.

## 2026-09-17

### Liidestuja arendaja-dokumentatsioon ja X-tee OpenAPI

- **Arendajajuhend** (`docs/developer/`) korrastatud liidestuja vaatest: sisemised
  URL-id, Docker/Nginx/K8s-seadistuse detailid ja CI-skriptid eemaldatud;
  alles jäid avalik mocki aadress (`dev.liiklusvalve.ee/developer`), teenuste
  näidised ja testtunnused.
- Lisatud märkus, et avaliku mocki kasutamine nõuab liidestuja välise
  IP-aadressi eelnevat whitelistimist (Kemiti teenuseomaniku kaudu).
- Uus eraldiseisev juhend ja Compose-fail mocki käivitamiseks liidestuja enda
  masinas (`docs/developer/lokaalne-mock.md`), sõltumatu ülejäänud rakendusest.
- Uus masinloetav **XroadOpenapi** leping (`docs/xtee/XroadOpenapi.yaml`) kõigi
  üheksa päris X-tee teenuse jaoks, koos näidis sisendite/väljunditega iga
  vastuskoodi kohta.
- Publitseerimisjuhendisse ja arendajajuhendisse lisatud Mermaid diagrammid
  (arhitektuur, üldine päringuvoog, `ErakorralineYVquery`/`ErakorralineYVconfirm`
  kahesammuline voog).
- Lisatud `docs/developer/smoke-test.sh` — kiire kontroll, kas lokaalne mock
  on üleval ja vastab ootuspäraselt (tervisekontroll + üks edukas ja üks
  veapäring). Täieliku regressiooni jaoks juhendatud Postmani kollektsiooni
  Newmaniga käivitamine lokaalse mocki vastu.
- Lokaalse mocki Compose-failis uuendatud `turnerrainer/ruuter` image
  0.10.0-rc peale; kontrollitud, et mock ja kogu Postmani/Newmani
  regressioonikomplekt (65 päringut, 127 assertsiooni) töötavad muutumatult.
- Eemaldatud arendajajuhendist viide sisemisele turvaserveri seadistuse
  juhendile — liidestujale piisab teenuste tabelist, näidetest ja
  XroadOpenapi lepingust.
- Arendajajuhendi POST-näidiste curl-käsud on nüüd otse kopeeritavad: varem
  viitasid nad kohapealsele failile (`--data-binary @docs/developer/
  examples/...`), mis eeldas repo olemasolu; nüüd on JSON-keha käsu sees.

### Haldus > eToimiku X-tee logid

- Uus vaade Haldus-menüüs — kuvab eToimiku `AnnaIsikuKvalifikatsioonid`
  X-tee päringute ajaloo (nii käsitsi otsingud kui öised automaatsed
  kontrollid), sh väljuva päringu ja saabunud vastuse täissisu.
- Filtrid: kuupäevavahemik (vaikimisi eile-täna) ja kolm staatuse checkboxi
  (Vaste leitud / Vastuseta / Vigane) + tuletatud "Kõik" märkeruut.
- Iga rida lingib vormile, mille andmete põhjal päring tehti (kui vorm on
  tuvastatav).
- Nõuab uut õigust `xroad.log.read` (antud ainult Super Admin Groupile).

## 2026-09-14

### Mootorsõiduki/haagise tehnokontrollkaardi X-tee andmete automatiseerimine

- "Jõustunud otsus", "Menetluse lõpetamise alus" ja "Erakorraline tehnoülevaatus
  läbitud" täidetakse nüüd automaatselt (e-toimiku ja liiklusregistri
  päringutega) ning kuvatakse kontrollkaardil loetava, mitte muudetava
  väljana — käsitsi sisestamise võimalus on eemaldatud.

### Mootorsõiduki/haagise tehnokontrollkaardi rikete märkimise parendused

- Osa/sõlme "Kontrollitud" ja "Ei vasta nõuetele" on nüüd kaks eraldi märget
  ühise valiku asemel — rikke valimine märgib osa automaatselt kontrollituks
  ning see jääb kontrollituks ka rikke hilisema eemaldamise korral.
- Rikke muutmisel või eemaldamisel kustub selle kirjeldus ka märkuste
  väljalt, mitte ei jää sinna alles.
- Sõidukeelu märke eemaldamisel kustub automaatselt ka sellega kaasnenud
  raske rikkumise kood (MSI302).
- Üldmenetluse valikul on menetluse viitenumbri väli nüüd "Väärteoasja
  number".
- Lisandus märge "Autovedu on katkestatud AutoVS § 51 lõike 3 punkti 1
  alusel".

### Rikkevaliku ripploend ei avanenud pikkade nimekirjade lõpus olevatel ridadel

- Sõidu- ja puhkeaja ning massi/mõõtmete rikkevaliku akendes ei avanenud
  "Vali" ripploend, kui rida jäi akna nähtava/keritava ala allserva lähedale
  (nt sõidumeerikute nimekirja lõpuosa, puhkeperioodide read) — ripploend
  avanes tegelikult, kuid jäi akna serva taha peidetuks. Ripploend avaneb nüüd
  vajadusel nupu kohale, mitte alla.

### Rooma I ja autojuhi lähetamise rikkumistele omaette akordionid

- Autojuhi sõidu- ja puhkeaja kontrollvormil said **Rooma I lepingu
  rikkumised** (määrus 593/2008) ja **autojuhi lähetamise nõuete
  rikkumised** (direktiiv 2020/1057) omaette akordionid "Sõidu- ja puhkeaja
  nõuete täitmine" ja "Andmed sõiduki massi ja mõõtmete kohta" plokkide
  vahele — varem sai neid valida ainult ühise rikkumiste valikuakna seest.

### Autojuhi lähetamise rikkumiste ploki pealkirja täpsustus

- Lähetamise rikkumiste ploki pealkiri kasutab nüüd direktiivist (EL)
  2020/1057 tulenevate autojuhi lähetamise nõuete rikkumiste kategooriate
  täielikku nimetust eesti ja inglise keeles.

### Tehnokontrollkaardi rikete klassifikaatori järelparandus

- Sõlme "muu" (11) rikete loend oli tühi — lisatud "11.1 Muu tehniline viga"
  (Lisa 2 järgi). Fabritseeritud sõlm "kinnitusmeetodid" (mis pidi eelmise
  paranduse käigus aeguma, kuid jäi vea tõttu samaks päevaks nähtavaks)
  eemaldatud täielikult.

### RSI teate eeltäitmise ja sõidu-/puhkeaja vormi salvestamise veaparandused

- Tehnilise kontrollkaardi läbisõidumõõdiku näidu olemasolul ebaõnnestus RSI
  teate eeltäitmine ("RSI teate loomiseks eeltäitmine nurjus") — näit saadeti
  serverile vale andmetüübina. Parandatud.
- RSI teatele ei kanta enam sõlme "veose kinnitamine" (sellel puudub ERRU
  vaste), kooskõlas endaga juba dokumenteeritud reegliga.
- Sõidu- ja puhkeaja vormi salvestamine (koondvormi "Salvesta kõik" kaudu, kui
  vormi ATP-välja ise ei muudetud) ebaõnnestus veaga "atpViolationFound
  expected string, got boolean". Parandatud.
- Mõlemale veale lisati regressioonitest: RSI eeltäitmisele Ruuteri enda
  dsl-test stsenaarium (DSL-tests/erru/rsi-build.test.yml, jooksutatud
  reaalse DSL-mootoriga), puhkeaja vormile Vitest üksuse test.

### Rahvastikuregistri kodakondsuse täitmise parandus

- Isiku otsimisel rahvastikuregistrist ei täitnud koondvormi/TRAM-kaardi
  kodakondsuse väli end ära — register tagastab kodakondsuse koodi
  numbrilise ISO-koodina (nt "233" Eesti kohta), mida ei õnnestunud riigi
  valikuloendiga sobitada. Kood teisendatakse nüüd valikuloendi koodiks.
  Kui register tagastab kodakondsuse määramata ("XX"), täidetakse väli
  valikuga „Määramata".

### PPA kontrollvormide sisendite ja failide parendused

- Autojuhi ja meeskonnaliikme sisenditel on eraldi tunnused ja valikugrupid,
  et meeskonnaliikme märkeruutude ja raadionuppude kasutamine ei muudaks
  peidetud autojuhi vormi.
- Faili valimine käivitab üleslaadimise ka TEDI antud ajutise failitunnusega.
  Failide eemaldamine jõuab serverisse ning aegunud faililoendi päring ei
  kirjuta uuemat loendit üle.
- Faili lisamise nupu nimi on „Lisa fail“ ning lisamine aktiveerub pärast
  vormi esimest edukat salvestamist.
- Faililoendi serverivastus teisendatakse kasutajaliidese väljadeks, et failinimed
  oleksid nähtavad ja failitunnused sobiksid allalaadimise ning kustutamise päringutesse.

### Mootorsõiduki ja haagise tehnokontrollkaardi rikete klassifikaatori parandus

- Sõlmede ja osade nimekirja punktid 10 ja 11 on ministri määruse nr 114 Lisa 1
  kohaselt „veose kinnitamine" ja „muu" (varem olid need vahetusse pandud ning
  ekslikult oli tekkinud ka eraldiseisev punkt 20 „kinnitusmeetodid", mida
  kehtestatud vormil ei ole).
- Punktis 0 „identifitseerimine" on nüüd ainult määruse Lisa 2 kaks rikkerida
  (registreerimismärgid, valmistajatehase tähis) — varasemad lisandunud read
  eemaldati.
- Rooliseadme, nähtavuse, valgustuse, muu varustuse ja saastete rikete
  nimekirjades parandati mitu vale/puuduvat/fabritseeritud rida vastavalt
  Lisa 2-le.
- Veose kinnitamise (p 10) alla lisati täismahus rikete nimekiri (sõiduki
  sobivus ja kinnitusmeetodid) vana kontrollkaardi süsteemi eeskujul, kuna
  määruse Lisa 2 andis vaid ühe koondrea.

## 2026-09-12

### PPA kontrollkaardi üldosa ja sõidu- ja puhkeaja vormide parendused

- Liiklusregistri otsingu nupp nimetab registri selgelt ning haagised ja nende
  tehnoseisundi kontrollkaardid kuvatakse nummerdatult koos registreerimismärgiga.
- Haagise tehnokontrollvorm lisatakse menüüsse ilma üldosast lahkumata ning
  valitud kontrollvormide menüü on kättesaadav ka üldosa allservas.
- PPA sõidu- ja puhkeaja vormilt eemaldati Transpordiameti liiniandmed ning
  meeskonnaliikme veo liik ja veoklass hoitakse autojuhi vormiga kooskõlas.
- Lisati lähetusdeklaratsiooni kontrollid, parandati EL-i rikkumiste raskusastmed
  ning ERRU punktid tuletatakse automaatselt valitud rikkumistest.
- Sõidu- ja puhkeaja vormile saab pärast esimest salvestamist lisada kontrolliga
  seotud faile.

### Riskiskoori värskendamine autojuhi/meeskonna alamvormi avalikustamisel

- Sõidu- ja puhkeaja alamvormi (autojuht/meeskonnaliige) avalikustamine
  käivitab nüüd ettevõtte riskiskoori ümberarvutuse kohe, samamoodi nagu
  koondvormi ja TRAM-kaardi avalikustamine juba teeb. Varem uuenes skoor
  alles järgmisel öisel taustatööl.

### Sisemised parendused: salvestamine/kinnitamine/avalikustamine

- Parandatud viga, kus kontrollkaardi/kontrollakti väljal sisestatud
  väärtus **0** (nt kilomeeter, sõidukite/juhtide/päevade arv, väikeste
  rikkumiste arv) võis salvestamisel või avalikustamisel vaikselt kaduma
  minna. Puudutas koondvormi ja välisriigi rikkumise kaardi avalikustamist
  ning Tööinspektsiooni akti ja TRAM-kaardi salvestamist/kinnitamist.
- Koondvormil ja TRAM-kaardil "Muu tee" täpsustusvälja kohustuslikkuse
  kontroll ei rakendunud varem kunagi — parandatud.
- CTUD teate päringu allika ja eesmärgi väljad on nüüd nõutud ka
  kasutajaliideses (serveripoolne kontroll oli juba olemas).
- ADR alamvormil on menetlusnumbri ja erandi õigusliku aluse kohustuslikkus
  nüüd kontrollitud ka serveripoolel, mitte ainult kasutajaliideses.

## 2026-09-11

### NU saatmise ja samaaegsete muudatuste parendused

- Salvestamine ja saatmine kontrollivad sama lukustatud teate kehtivat versiooni. Saadetud või veaga lõppenud teadet ei saa vana mustandi kaudu uuesti avada ning versiooninumbrid on kordumatud.
- Saatmisel kontrollitakse deklaratsiooni kehtivust ja kaitstud isiku- ning tunnistuseandmeid. Muutunud allikandmed tuleb vormis värskendada, üle vaadata ja salvestada; salvestamata muudatustega saatmine on blokeeritud.
- Väliskutsesse läheb terviklik salvestatud sõnum. Ühendusvead ja aegumised salvestatakse veana enne integratsioonilogi kirjutamist.
- Lisatud on PostgreSQL-i samaaegsete tehingute, Ruuteri HTTP-/ühendusvigade ja kasutajavormi regressioonitestid.
- Playwright kontrollib NU nimekirjast detailvaate avamist ning aegunud vormiversiooni konflikti kuvamist kasutajale.

### NU skeemile vastavuse kontrolli parendused

- CI kontrollib NU väljade SQL-reegleid ja andmebaasipiiranguid versioonihalduses oleva ERRU MoveHub 3.5 XSD-koopia vastu. Staatika ja mutatsioonitestid töötavad ilma Dockerita; skeemist genereeritud PostgreSQL-testid ning saatmise ja EN-i regressioonitestid käivitatakse E2E andmebaasil pärast migratsioone.

### NU andmebaasimigratsioonide parendused

- NU valideerimise ja sõnumivahetuse SQL-migratsioonid on seotud Liquibase XML-muudatustega ning neil on tagasipööramise skriptid. Vajalikud funktsioonid luuakse nüüd tavapärase andmebaasiuuenduse käigus.

### NU integratsiooni ulatuse parendused

- Kokkuleppimata kinnituse edastamise callback ja automaatsed viieminutilised veastaatused on eemaldatud. Väljamineva päringu tulemus salvestatakse sünkroonse vastuse põhjal; seotud ERRU ErrorNotification teate käsitlus säilib.

## 2026-09-10

### NU sõnumivahetuse ja valideerimise parendused

- Kuupäevata saabunud sobimatusteade saab Eesti aja järgi esmase vastuvõtu kuupäeva; korduv teade säilitab algse kuupäeva ja kinnituse.
- ERRU väljade pikkusi, kuupäevi, lubatud väärtusi ning nime- ja tunnistuseplokkide terviklikkust kontrollitakse enne salvestamist või saatmist. NYSIIS võtme piir on 100 märki.
- Saatmise identifikaatorid salvestatakse enne väliskutset. Vigane kinnitus lõpetab saatmise veaga.
- Seotud veateadete sisemised vastuvõtjad säilitavad vahetuse ajaloo ning käsitlevad kordusi idempotentselt. Hilinenud edu ei taasta veaga lõppenud teadet.
### Kontrollvormide PDF-printimise parendused

- Kõigil kontrollvormidel saab nüüd alla laadida nii salvestatud andmetega PDF-i
  kui ka tühja blanketi. Uuel salvestamata vormil on saadaval tühi blankett.
- Lisandusid koondvormi, välisriigi rikkumise, tööinspektsiooni, hea maine ja
  Transpordiameti kontrollkaardi PDF-mallid.
- Sõiduki ja haagise tehnilise kontrollkaardi väljatrükk sisaldab alati kaardi
  esi- ja tagakülge ühes PDF-is.
- Varasema vormiversiooni vaatamisel prinditakse valitud versioon. Paarimehe
  kontrollkaart kasutab väljatrükil paarimehe, mitte esimese juhi andmeid.

### RSI päringu ja väljatrüki parendused

- Tehnilise kontrollkaardi vaatest saab koostada RSI teate ning teatele kantakse
  kontrollitud sõlmed, puudused ja nende raskusastmed.
- RSI päringu vaates ja PDF-is kuvatakse päringu detailid ning väljatrüki paigutus
  vastab paremini kontrollkaardi struktuurile.

### Rahvastikuregistri sünniaja parendus

- Rahvastikuregistrist saabunud sünniaeg teisendatakse vormivälja jaoks ühtsesse
  kuupäevavormingusse, sõltumata X-tee vastuse algsest esitusviisist.

### TRAM kontrollkaardi menetlusvälja parendus

- Uuel TRAM kontrollkaardil kuvatakse menetluse liigi valik õigesti ka enne vormi
  esimest salvestamist.
### NCR päringu ja Tööinspektsiooni kontrollkaardi parendused

- NCR teate loomisel eeltäidetakse esitav pädev asutus üldosa kontrollija asutuse järgi ning sihtliikmesriik sõiduki riigi tunnusmärgi järgi.
- NCR koostamise päring saadab seotud SP-vormi võtme alati stringina.
- Tööinspektsiooni kontrollkaardi ettevõtte registrikood, sõidukite arv ja juhtide arv normaliseeritakse salvestamisel API stringivormingusse.

### Tööinspektsiooni kontrollkaart — äriregistri otsing

- Ettevõtte nime ja registrikoodi välja kõrval on nüüd **"Otsi"** nupp, mis
  teeb X-tee kaudu äriregistri päringu. Vaste korral (kummagi välja järgi)
  täidetakse nii ettevõtte nimi kui registrikood automaatselt. Mitme vaste
  puhul kuvatakse valiku aken.

## 2026-09-10

### Vormiotsingu ja teavituste parendused

- Vormiotsingu filtrite paigutus on selgem ning teavituse loetuks märkimine
  uuendab kohe ka päise lugemata teadete arvu.
- Saadetud teadete filtri ja päise paigutust korrastati ning riskiskoori
  risttabelis saab valida ka tühja riskitaseme.

### Kustutatud kontrollvormide versiooniajaloo parendus

- Kustutatud kontrollvormide versioonid säilitatakse eraldi arhiivis ja neid saab
  vormi versiooniajaloo kaudu vaadata ka pärast tööandmete puhastamist.

### NCR (kontrollitulemuse teate) täiendused

- Raskete rikkumiste (MSI/VSI/SI) rippmenüü on nüüd ERRU koodi järjekorras
  väiksemast suuremaks.
- Kaks kabotaaži-koodi said täpsema kirjelduse: **VSI869** = veoseveo kabotaaž
  (määrus (EÜ) nr 1072/2009), **VSI872** = sõitjateveo kabotaaž (määrus (EÜ)
  nr 1073/2009) — varem oli mõlemal identne tekst.
- Raske rikkumise juures on **"Karistust saab edasi kaevata"** vaikimisi
  **"Ei"** (varem "Jah"). Ametnik saab vajadusel muuta.
- NCR teate vaate **vastuseplokk** kuvab nüüd ka veoettevõtja aadressi,
  kehtestatud karistused (määranud asutus, liik, kestus või määramata jätmise
  põhjus) ning teate kuupäeva ja kellaaja.

### Rahvastikuregistri ja Postkasti X-tee liiklus läbi XTR-i

- Rahvastikuregistri isikupäring ja Postkast 2.0 teavituste saatmine käivad nüüd
  läbi ühise X-tee väljumispunkti (XTR REST passthrough), samamoodi nagu
  äriregistri, liiklusregistri ja e-Toimiku päringud. Kasutajale nähtavat
  muutust ei ole — päringute tulemus ja vormide käitumine jäävad samaks.
- Rahvastikuregistri päring kajastub isikule eesti.ee andmejälgijas nüüd tekstiga
  „Järelevalve käigus isiku andmete päring rahvastikuregistrist" ning kirje
  tekib ka siis, kui register vastust ei anna.

## 2026-09-09

### CTUD päringu ja vastuse kuva täiendused

- Veoettevõtja otsinguväljade järjekord on nüüd veoettevõtja nimi, tegevusloa või
  selle koopia number ning sõiduki registreerimisnumber.
- Väljaläinud CTUD päringu vastuses kuvatakse vastuse osapooled ja aeg ning kõik
  tegevusloa peatamise või kehtetuks tunnistamise andmed.

### CGR mainepäringu parendused

- Sihtliikmesriikide loendisse on lisatud Norra.
- Päringu kopeerimisel säilivad päringu eesmärk, pädev asutus ja päringu allikas.

### ADR kontrollkaardi PDF-prindi tugi
## 2026-09 — Transpordiameti kontrollkaart: üks vorm, üks elutsükkel

- **TRAM kontrollkaart** on nüüd **üks vorm**: üldosa ja sõidukijuhi andmed on
  samal keritaval lehel, ilma eraldi vahekaardi ja alamvormita. Uue kaardi puhul
  ei pea enam üldosa esmalt salvestama, et juhi sektsioon avaneks. Sõidukijuhi
  sektsioonis on täies mahus veoliik, dokumendi-/õiguse kontroll, rikkumised
  (EL määruste kaupa), kabotaaž, ERRU punktid ja kontrolli tulemus / menetlus.
- **Üks vorminumber** `tram-AAAA-NNNNN/versioon` (varasema kahe numbri asemel).
- **Elutsükkel Salvestatud → Kinnitatud → Avaldatud** on nüüd ühe nupurea taga.
  Avalikustada saab ainult kinnitatud kaardilt.
- **Automaatne avalikustamine e-Toimikust:** kui kaardil on menetluse viitenumber
  ja Eesti isikukoodiga juht, avalikustab öine sünkroon kaardi automaatselt, kui
  e-Toimikust tuleb jõustunud karistus. Karistuseta lõpetatud menetluse korral
  avalikustab inspektor käsitsi.
- Marsruut muutus: `/control-forms/tram-driver/…` → `/control-forms/tram-control-card/…`
  (vana link suunab kontrollvormide otsingusse).

## 2026-09 — ADR kontrollkaardi PDF-prindi tugi

- **ADR kontrollkaardil** ilmub vaatamis- ja avalikustamisvaates nupp **„Prindi"**
  rippmenüüga:
  - **„Prindi täidetud vorm"** — laadib alla täidetud vormi PDF-na, kus kõik
    salvestatud andmed on täidetud.
  - **„Prindi tühi vorm"** — laadib alla tühja vormi PDF-na (blankett paberile
    täitmiseks).
- PDF genereeritakse serveri poolel (`pdf-creator` mikroteenus) ja saadetakse
  brauserisse allalaadimisena — puudub vajadus eraldi printeridialoogiks.
- Toetatud on ka varasema versiooni (snapshot) printimine.

### Koondvormi kasutajaliidese parendused

- **Isikukoodi otsinguväljad** on nüüd paigutatud loetavamalt: Eesti isikukood ja
  „Otsi rahvastikuregistrist" nupp on vasakus veerus (eesnime all), välisriigi
  isikukood on paremas veerus (perekonnanime all). Varem mõlemad väljad
  venisid üle kogu vormi laiuse.
- **Vormi salvestamine katkestab valideeringuveaga:** kui üldosa (vahekaart 1)
  sisaldab vigu, lülitub rakendus automaatselt esimesele vahekaardile, et viga
  oleks nähtav — varem jäi vahekaart avamata ja punased veatekstid polnud
  kasutajale nähtavad.
- **Aadress ja maantee:** kui nii aadress kui maantee on täitmata, kuvatakse
  veateade — varem salvestus vorm ilma selge veata, kuid server lükkas tagasi.
- **Töölaua „Täida" nupp** on nüüd halli taustaga, kui sellel hetkel ei saa
  ühtegi vormi täita (nt kõik load on juba täidetud) — varem nägi nupp alati
  primaarse nupuna välja, olenemata olekust.

---

## 2026-09 — Transpordiameti kontrollkaardi täiendused

Transpordiameti (TRAM) ettepanekute põhjal:

- **Autojuhi alamvorm alati nähtav** — olemasoleval TRAM kontrollkaardil kuvatakse
  autojuhi andmete vahekaart nüüd kohe, ilma et peaks „Lisa autojuht" nuppu
  vajutama. Autojuht ei ole endiselt kohustuslik.
- **E-toimiku karistuse kvalifikatsioonid** — TRAM kontrollkaardile lisati
  kirjutuskaitstud e-toimiku päringu kaart (sama, mis PPA koondvormil).
- **„Ei ole asjakohane" märkeruut** — „Sõidukijuhi andmed" pealkirja all; märgituna
  ei ole autojuhi ees- ja perekonnanimi enam kohustuslikud (ainult TRAM).
- **Sõidukijuhi andmeväljad** — uus järjekord (eesnimi, perekonnanimi, Eesti
  isikukood, „Otsi rahvastikuregistrist" nupp, välisriigi isikukood, kodakondsus,
  sünniaeg); isikukoodi väljad kitsamad. RR-otsing täidab nime, kodakondsuse ja
  sünniaja. Kehtib nii PPA kui TRAM kontrollkaardil.
- **Äriregistri otsing ettevõtte nime järgi** — lisaks registrikoodi järgi
  otsingule saab nüüd otsida ka ettevõtte nime järgi; mitme vaste korral kuvatakse
  valikuaken. Kehtib nii PPA kui TRAM kontrollkaardil.
- **Mootorsõiduki kategooria paigutus** — „(e) M2" ja „(f) M3" mahuvad ühele reale,
  „Muu" tekstiväli kuvatakse vahetult „Muu" valiku järel.
- **Haagise pealkiri** — „Haagis #1/#2/#3" asemel „Haagis 1/2/3".

---

## 2026-09 — Sõitjateveo liinivedu: liini number ja nimetus + dokumendikontrolli täiendused

- **Liini number ja liini nimetus** — kõikide liinivedude korral (nii siseriiklik kui
  rahvusvaheline) kuvatakse nüüd autojuhi sõidu- ja puhkeaja alamvormil kaks uut
  tekstivälja: „Liini number" ja „Liini nimetus". Väljad on nähtavad ainult siis,
  kui veoliigiks on valitud **Sõitjatevedu**. Kehtib nii PPA kui Transpordiameti
  kontrollkaardil.
- **„Muud dokumendid" osa** (dokumendi/õiguse kontrolli akordion) täiendati seitsme
  sõitjateveo-spetsiifilise kirjega, mis esinesid PPA pabervormil kuid puudusid
  digisüsteemist:
  - Vedaja nimi / kaubamärk sõiduki parempoolsel välisküljel
  - Liini number ühissõidukil
  - Liini nimetus ühissõidukil
  - Vedaja ennetab liiniloa (ATL) andja kinnitatud sõiduplaani
  - Vedaja ei peatu sõiduplaanis märgitud peatuses
  - Vedaja teenindab märkimata peatust
  - Vedaja kasutab mittevastavat sõidukit
  Kirjed kuvatakse ainult **sõitjateveo** veoliigi korral.
- **Vaatamisvaates (kinnitatud/avalikustatud vorm)** peideti nüüd ka Transpordiameti
  kontrollkaardil sektsioonid „Sõidu- ja puhkeaja nõuete täitmine", „Sõiduki mass
  ja mõõtmed" ning „ATP kokkuleppe nõuete kontroll" — need on TRAM-le ebaolulised
  ja täideti taustprogrammis vaikeväärtustega (varasemalt peitis ainult muutmisvaade).

---

## 2026-09 — Teavituselt navigeerimine seotud vormile

- **Teavituste loendis** on igal real, millele vastab konkreetne kontrollvorm, nupp
  **„Ava vorm"**. Nupule vajutades avaneb vorm otse ja teavitus märgitakse
  automaatselt **loetuks**.
- Toetatud vormi tüübid: autojuhi sõidu-/puhkeaeg (PPA ja TRAM), liitvorm,
  välisriigi rikkumine, sõiduki tehnoülevaatus, haagise tehnoülevaatus, autoveo
  katkestamine, hea maine, tööinspektsioon, ADR, NCR, RSI, CTUD, CGR.

---

## 2026-09 — Muud dokumendid: „ei vasta nõuetele" valik + lepingukirje tekst

- **„Muud dokumendid" osa** (dokumendi/õiguse kontrolli akordion): valikud vastavad
  nüüd pabervormiga — **Nõuetekohane | ei vasta nõuetele | Puudub**.
  Varasem „Ei kontrollitud" on asendatud „ei vasta nõuetele" valikuga.
- **„Sõidukijuhi tööleping"** kirje täistekst on uuendatud:
  _„Sõidukijuhi tööleping või sellest lepingust osapoolte kinnitatud väljavõte"_
  (eemaldati viide TÖR-registripäringule riigisisesel veoseveol).

---

## 2026-09 — Veaparandus: koondvormi asutuse väli salvestas numbrilise ID

- **Koondvormil ja välisriigi rikkumise vormil** salvestus inspektori asutuse
  väärtus valesti numbrilise ID-na (`"1"`) asemel organisatsiooni koodina
  (`"PPA"`). Selle tõttu: asutuse rippmenüü ei näidanud salvestatud valikut
  õigesti; struktuuriüksuste filter ei töötanud PPA kasutajal.
- **PPA kasutajal** ebaõnnestus uue vormi salvestamine veateatega
  `InvalidParameterTypeException: expected string, got number` — ametniku
  asutuse identifikaator jõudis serverisse arvuna.
- Parandus: autentimisteenuse vastus sisaldab nüüd asutuse **koodi**
  (`organisationcode`); asutuse valik salvestab alati koodi; olemasolevad
  andmebaasi kirjed konverteeritakse migratsiooniga automaatselt.

---

## 2026-09 — Kasutaja loomine: telefon ja ligipääsu lõpp salvestatakse

- Uue kasutaja (nii asutuse- kui kohaliku administraatori) loomisel läksid
  **telefoninumber** ja **ligipääsu lõppkuupäev** varem kaotsi — väljad
  salvestusid tühjaks, sõltumata sisestusest. Nüüd salvestatakse mõlemad
  õigesti. (Olemasolevate kasutajate muutmisel see viga ei esinenud.)

---

## 2026-09 — Koondvormi salvestamine ei anna enam „varjatud" viga

- **Koondvormi loomine/muutmine** võis teatud olukorras (nt kui ametniku profiilil
  puudus struktuuriüksus) ebaõnnestuda ilma selge veateateta — server tagastas
  läbipaistmatu tehnilise vea `TypeError: cannot convert 'null' or 'undefined' to
  object`. Nüüd:
  - tühjaks jäänud kohustuslikud tekstiväljad (nt inspektori üksus) salvestatakse
    tühjana, mitte ei blokeeri salvestamist andmebaasi tasandil;
  - **„Üksus"** väli on koondvormil nüüd kohustuslik (nagu andmebaas eeldab);
  - kui salvestamine andmebaasi siiski ebaõnnestub, kuvatakse **tegelik veateade**,
    mitte tehniline tõrge — see kehtib **kõigi kontrollvormide** salvestamisel.
- Sama parandus rakendati välisriigi rikkumise vormi inspektori-väljadele.

---

## 2026-09 — Menüü: „Riskiskoorid" järjekord

- Menüüpunkt **„Riskiskoorid"** paikneb nüüd vasakmenüü ülatasandi loendi
  **lõpus, vahetult „Haldus" kohal** (varem kohe „Otsingu" järel, ERRU-punktide
  ees).

---

## 2026-09 — NCR (kontrollitulemuse teated): parendused

- Lehe ja teate pealkiri: **„Kontrollitulemuse teated NCR"** (varem „NCR teated").
- Uue teate nupp: **„Uus NCR teade"**; kontrollkaardil **„Loo NCR teade"**.
- Loendisse lisandus veerg **„Automaatne"** (Jah/Ei) ja samanimeline otsingufilter
  — näitab, kas LJVIS saatis teate ise automaatselt (öine väljasaatmine).
- Uue teate vaikeväärtused: teate esitav pädev asutus = **Kliimaministeerium**,
  päringu allikas = **„Pädev asutus"**. Väljasaatmisel teisendatakse asutuse nimi
  ingliskeelseks ametlikuks nimeks (nt „Ministry of Climate").
- Raskete rikkumiste valikus ja vaates kuvatakse nüüd **ERRU kood** kirjelduse ees
  (nt „MSI101 – …").
- Väljanimi „Ühenduse tegevusloa number" → „Ühenduse tegevusloa või selle
  kinnitatud ärakirja või tõestatud koopia number".

---

## 2026-09 — Välisriigi rikkumise kontrollkaart: parendused

- Pealkirjad korrastatud: „Rikkumise avastamise aeg ja koht" → **„Kontrolli aeg
  ja koht"**; „Rakendatud sanktsioon" (ploki pealkiri) → **„Kontrolli tulemus"**;
  „Sanktsiooni märkused" → **„Märkused"**; loakoopia väli → **„Ühenduse
  tegevusloa, selle kinnitatud ärakirja või tõestatud koopia number"**.
- **Kontrolli kellaaeg**: tunni ja minuti vahele tekib nüüd koolon automaatselt.
- **Veoettevõtja nime järgi otsing**: „Vali" kannab nüüd üle ka registrikoodi.
- **„Soovitatud meetme täpsustus"** (meede „Muu") ja **„Ametinimetus"** ei ole
  enam kohustuslikud väljad — see takistas varem vormi salvestamist.
- **Failide plokk „Kontrolliga seotud failid"** on nüüd nähtav ka enne
  salvestamist (väljal tekst „Laadi üles fail").
- Pärast **avalikustamist** kuvatakse kaardi lõpus plokk **„Teavitused"** kahe
  märkega: „Saabus välisriigi pädeva asutuse ettepanek… Edasta teavitus
  tööinspektorile" (saadab e-kirja tööinspektorile) ja „Teavita vedajat
  rikkumisest". Haldusmenetluse plokist need märked eemaldati.
- Parandatud viga, kus vormi avalikustamine kustutas haldusmenetluse andmed.

---

## 2026-09 — Töölaua ploki nimi: „Koondvorm"

- Töölaua vasakpoolne plokk kannab nüüd nime **„Koondvorm"** (varem
  „Kompleksvorm"); ka „Töös olevad koondvormid" tabel ja tühja loendi tekst.
  Ühtne termin kogu rakenduses (vorminumbrid `KOOND-…`, kustutamisdialoog jm).

---

## 2026-09 — Menüü: „Riskiskoorid" eraldi punktiks

- Menüüpunkt **„Riskitasemed"** on tõstetud „Haldus" alt välja **vasakmenüü
  ülatasandile** ja ümber nimetatud **„Riskiskoorid"**. Sisu ja õigus
  (`risk_report.list`) ei muutu.
## 2026-09 — RSI (tehnokontrolli teated): parendused

- Lehe ja teate pealkiri: **„Tehnokontrolli teated RSI"**; uue teate nupp
  **„Uus tehnokontrolli teade RSI"**.
- Uue teate vaikeväärtused: teate esitanud pädev asutus = **Kliimaministeerium**
  (rippmenüü, varem vaba tekst), inspektor = **„Politsei- ja Piirivalveamet"**.
  Väljasaatmisel teisendatakse mõlemad ingliskeelseks ametlikuks nimeks.
- Teate number kuvatakse nüüd ka koostamisvaates („määratakse salvestamisel").
- **Tehnokontrolli tulemused**: kolm valikut („Vastab nõuetele", „Korraline
  tehnoülevaatus", „Keelamine või piiramine") on nüüd üksikud märkeruudud
  (varem Jah/Ei raadionupud).
- „Kontrollitud punkt" nimedest ja rikkekoodidest eemaldati „CAA_" eesliide.
- Kuupäeva- ja kellaajaväljal tekivad eraldajad (punktid, koolon) sisestamisel
  automaatselt.
- „Ettevõtja ühenduse tegevusluba" → „Ettevõtja ühenduse tegevusloa number".

---

## 2026-09 — Hea maine vorm: pealkiri ja abitekst

- Vormi pealkiri (nii ametniku kui kodaniku vaates ning „vormi ei leitud"
  teates) on nüüd sama, mida kasutab töölaud ja menüü: **„Hea maine nõudele
  mittevastavaks tunnistatud veokorraldusjuht"** senise „Hea maine vorm" asemel.
- CTUD-päringu abitekst: „…siis veokorraldaja andmed on kohustuslikud" →
  „…siis **veokorraldusjuhi** andmed on kohustuslikud".

---

## 2026-09 — VR kontrollkaart: RS ettepanekud

- Ühe sanktsiooni asemel saab nüüd märkida mitu sanktsiooni korraga (lisasanktsioonid lisatakse põhisanktsiooni kõrvale).
- Lisandus **haldusmenetluse plokk**: KLIM selgitustaotluse kuupäev, vedaja seletus, karistuse kehtivus, AKVK koosolek, komisjoni otsus ja otsuse vabatekst.
- Süsteem hoiatab, kui sama ettevõtte, sõiduki ja kuupäevaga VR vorm on juba olemas.
- NCR-teatise vaates saab nüüd otse luua sellele vastava VR kontrollkaardi — vorm täidetakse NCR andmetega eeltäidetult.
- Vormiotsingus on VR kontrollkaardile lisandunud kaks filtrit: teatav riik ja sanktsioon.
- Nupu tekst muudetud: „Loo VR kontrollkaart" → „Loo välisriigis toimunud rikkumise kontrollkaart".

---

## 2026-09 — ADR-vorm: veetavate ohtlike kaupade plokk ja aadressiväljad

- Väli **„Pakendirühm"** on nüüd vabateksti asemel valik loendist: tühi valik,
  „I pakendirühm – väga ohtlik aine", „II pakendirühm – keskmise ohtlikkusega
  aine", „III pakendirühm – madala ohtlikkusega aine", „Ei ole määratud"
  (klassifikaator `ADR_PACKING_GROUP`).
- Ploki **„Veetavate ohtlike kaupade andmed"** pealkirja alla lisati selgitus
  „Täidetakse rikkumise tuvastamise korral".
- Aadressiväljade **riigi** rippmenüü esimene tühi valik on nüüd nähtava sildiga
  („—"), et ekslikult valitud riiki saaks tühjendada. Kui riik on **Eesti**, saab
  ka **maakonna** ja **linna/valla** valiku tühjaks jätta. (Muudatus kehtib kõigil
  aadressivälju kasutavatel kontrollvormidel.)

---

## 2026-09 — ADR-vorm: rikkumiskirjete märkused ja koondväli

- Iga rikkumiskirje (nii kontrollkaardi punktide all kui „Muu rikkumine" all)
  saab nüüd **„Märkused"** vabatekstivälja.
- Ploki **„Märkused"** all kuvatakse **kirjutuskaitstud koondtekst** kõigist
  rikkumiskirjete märkustest, kujul „12. Veodokumendid, Rikkumine 1: tekst;
  16. Veoks lubatud kaubad, Rikkumine 1: tekst, Rikkumine 2: tekst". Käsitsi
  sisestatav „Märkused" väli jääb eraldi puutumata.
- Koond salvestatakse vormiga (kasutamiseks väljatrükil / X-teel).

---

## 2026-09 — ADR-vorm: rikkumisliigi valikus ametlik rikkumise kood

- Rikkumiskirje väljal **„Määruse (EL) 2016/403 rikkumisliik"** on iga valiku ees
  nüüd **ametlik rikkumise kood** määruse lisa 2 riskikategooriate tabelist
  (nt „VSI 856 – veetava aine kohta puudub teave, mis võimaldaks kindlaks teha
  rikkumise raskusastet"). Varem oli ees seostetabeli sisemine rea number.
- Vorm salvestab rikkumiskirje juurde nüüd selle ametliku koodi.

---

## 2026-09 — ADR-vorm: rikkumiste punktide pealkirjad määruse lisa 2 kujule

- ADR kontrollvormi rikkumiste ploki **kontrollkaardi punktide (12–27) pealkirjad**
  on viidud kliimaministri määruse **lisa 2** sõnastusega täpselt vastavusse.
- Iga pealkirja ees on nüüd **punkti number** (12–26 ja 27 „Muud rikkumised") ning
  pealkirja järel **sulgudes samad ADR-viited**, mis on toodud lisas 2 (osal „nt",
  osal ilma). Näiteks „14. Sõiduki vastavustunnistus (ADR 8.1.2.2 (a), 9.1.3)".

---

## 2026-09 — Postkast 2.0: saadetud kirjade logi (analüüs 12-2)

- **Saadetud kirjad** tabelis on nüüd **1 rida = 1 saatmiskatse ühele adressaadile**
  (varem 1 rida sai olla mitu saajat). Staatuseid on **4**: „Saatmisel (ootel)",
  „Saatmisel (töös)" — mõlemad kuvatakse tabelis lihtsalt **„Saatmisel"** —,
  „Saadetud" ja **„Viga"**. Vea korral kuvatakse ebaõnnestumise põhjus tooltipina
  staatuse peal.
- Uus veerg **„Teavituse tunnus"**; „Adressaat" veerg näitab nüüd otse saaja
  e-posti aadressi.
- Kõik veerud peale „Tegevused" on **sorditavad**.
- Uued filtrid: **adressaat** (sisaldab-otsing) ja **teavituse tunnus**
  (täpne otsing); kuupäevafilter on nüüd **vahemik** (alates/kuni).
- Kui otsingule ei vasta ükski rida, kuvatakse tekst „Otsingule vastavaid
  teavitusi ei leitud." tavalise tühja tabeli asemel.
- **„Saada uuesti"** ei ava enam eraldi vormi uue e-posti sisestamiseks — kinnitusel
  saadetakse teavitus uuesti täpselt samale adressaadile muutmata kujul.
- Õigus **notification.admin** on asendatud kahega: **notification.list**
  (logi nägemine) ja **notification.resend** (uuesti saatmine).
- Väline saatmine (e-kiri) käib nüüd **X-tee kaudu Postkast 2.0 teenusega**.
  Saatmise lõppstaatust uuendab taustatöö; kui lõppstaatust ei saabu 24 tunni
  jooksul, märgitakse teavitus „Veaks".
- Uus administraatori juhendi peatükk **„Teavitused"** kirjeldab vaadet,
  õigusi, filtreid ja uuesti saatmist.

---

## 2026-09 — ADR (ohtliku veose) kontrollvorm kliimaministri määruse kujul

- **Rikkumiste plokk** on täielikult ümber tehtud ja järgib nüüd kliimaministri
  määruse (RT I, 16.06.2026, 11) lisa 1: rikkumised on struktureeritud
  **kontrollkaardi punktide 12–27** kaupa (pealkiri koos ADR-viitega). Iga punkti
  all on kontrollimise staatus **C / NC / NA** ning „rikkumine tuvastatud"; iga
  tuvastatud rikkumine on **eraldi korratav kirje** (riskikategooria I/II/III,
  rikutud ADR punkt, võimalikud vastutavad osalejad, ning vedaja vastutuse korral
  määruse (EL) 2016/403 rikkumisliik koos automaatse raskusastmega).
- Uus plokk **„Muu rikkumine"** — saab lisada n+1 rikkumist, mida punktid 12–27
  ei kata.
- **Veetavate ohtlike kaupade** real: „ÜN-number" → **„ÜRO number"**; „Ühik" on
  nüüd valik loendist (l, kg, t, m³, tk, pakendit, ballooni, NEM kg).
- **Mahuti tüüp** on mitmene valik (koormas võib olla mitu ohtlikku kaupa eri
  mahutites).
- **Erandi kohaldamine**: lisatud „Märkus (direktiivi 2008/68/EÜ erandid)".
- **Kontrolli tulemus**: sõidukeeld (direktiivi (EL) 2022/1999 artikkel 5) ja
  autoveo katkestamine on nüüd eraldi lisameetmed, mitte tulemuse valik.
  Üldmenetluse puhul on viitenumbri väli **„Väärteoasja number"**.
- **Laadimisaadressid**: riik ei ole enam vaikimisi Eesti; riigivaliku alguses on
  tühi valik; välisriigi puhul saab maakonna ja linna/valla käsitsi täita.
- Andmehaldus: uued klassifikaatorid **ADR kontrollkaardi punktid**
  (`ADR_CONTROL_CHECKPOINT`) ja **ADR koguse ühik** (`ADR_QUANTITY_UNIT`).

---

## 2026-09 — Kasutus- ja administraatorijuhend ekraanipiltidega

- **Kasutusjuhendi ja administraatorijuhendi peatükid** on nüüd illustreeritud
  ekraanipiltidega: sisselogimine, vasakmenüü ja „Vaade" rollivahetus, ametniku ja
  kodaniku töölaud, kõik kontrollkaardi vormid ja alamvormid (välisriigi rikkumine,
  liitvorm ja selle alamvormid — sõidu-/puhkeaeg, tehnokontroll, ADR, autoveo
  katkestamine —, tööinspektsioon, hea maine, Transpordiameti kontrollkaart),
  failide lisamine, vormi versioonid, riskitasemete loend ja auditilogi; administraatori
  poolel kasutajate, kasutajagruppide ja klassifikaatorite haldus.
- Ekraanipildid genereeritakse korratava skriptiga (`docs/screenshots/capture.mjs`)
  näidisvormide põhjal (`DSL/Liquibase/test/20260903100000-user-guide-fixture-forms.sql`),
  nii et UI muutudes saab need uuesti luua.
- Juhend on ka **Confluence'is** navigeeritava lehepuuna (wiki.kemit.ee, ruum LIA,
  leht „LJVIS2 kasutusjuhend"); uuendamiseks `scripts/publish-guide-to-confluence.py`.

---

## 2026-09 — Liitvorm: raadionupu sildid ei kuku kitsal ekraanil nupu alla

- **Liitvormi raadionupu valikute** (mootorsõiduki ja haagise kategooria,
  teekasutustasu staatus) sildid jäid kitsal ekraanil või mitme avatud
  vahekaardiga vaates raadionupu alla. Nüüd asetatakse kitsas vaates iga valik
  omaette reale, nii et nupp ja silt on alati kõrvuti. Paigutus reageerib ka
  siis, kui avatud andmevormi vahekaardid kitsendavad vormi töölaual, ja kehtib
  ühtviisi nii liitvormi loomise kui muutmise vaates.

---

## 2026-09 — Teavitused: „Märgi loetuks" ja „Saada uuesti" tööle, saadetud kirjade filtrid

- **„Märgi loetuks" (üksik teavitus) ja „Saada uuesti" (ebaõnnestunud e-kiri)**
  toimivad nüüd kasutajaliideses — varem ei jõudnud nupuvajutus serverini ja midagi
  ei juhtunud.
- **„Saadetud kirjad" vaade** (nähtav ainult peakasutajale) näeb nüüd välja nagu
  ülejäänud rakenduse loendivaated: **filtririba** (staatus, sõnumi liik, alates
  kuupäevast) koos „Otsi" ja „Tühjenda filtrid" nuppudega ning **leheküljed**
  (20 rida lehel, uuemad ees).
- **„Saatmise raport" ja „Saada uuesti"** avanevad nüüd korralike modaalakendena,
  mitte kogu tabelivaate asemele.

---

## 2026-09 — Teavituste kelluke uueneb taas reaalajas

- **Päise ja külgmenüü teavituste kelluke** uueneb nüüd usaldusväärselt kohe, kui
  tekib uus teavitus — vahepeal võis loendur jääda vananenud arvu näitama kuni
  lehe värskendamiseni.
- **Brauserikonsool ei täitu enam WebSocket-i vigadega.** Ühendus katkemise korral
  taastub see kasvava viivitusega ja korduva ebaõnnestumise järel langeb rakendus
  vaikselt tagavararežiimile (perioodiline pärimine), ilma vearodata.
- **Avalikustamine ei anna enam eksitavat viga.** Kontrollkaardi avalikustamisel
  võis kõrvaltoiminguks oleva teavituse loomise häire kuvada kasutajale vea, kuigi
  vorm sai tegelikult avalikustatud. Nüüd avalikustamine õnnestub sõltumatult ja
  juba avalikustatud vormi uuesti avalikustamine annab korrektse selgituse.
- *Paigaldusmärkus:* rakenduse ette jääv veebiserver / koormusjagaja peab lubama
  WebSocket-i uuendamise (`Upgrade`) teel `/api/notifications/connect`.

---

## 2026-09 — Tühjad klassifikaatori-rippmenüüd vormidel

- **Kontrollvormide klassifikaatori-rippmenüüd** (nt SP-vormi „Veoklass",
  liitvormi „maakond", „linn/vald" ja „maantee", samuti rikkumiste ja
  dokumendikontrolli valikud) võisid olla kõik korraga tühjad („Valikud
  puuduvad"), kuigi väärtused olid klassifikaatorihalduses olemas ja kehtivad.
  Põhjus: klassifikaatori väärtuste päring katkes veaga, kui mõnda
  klassifikaatorit oli kunagi muudetud (nime/kirjelduse redigeerimine loob uue
  versioonikirje). Päring valib nüüd alati klassifikaatori viimase versiooni.

---

## 2026-09 — Liitvorm: kõik andmevormi vahekaardid on alati avatavad

- **Liitvormile mitme andmevormi lisamisel** ei jää viimasena lisatud vormide
  nimetused enam ekraanilt välja. Kui vahekaardid ei mahu ühele reale, koondab
  rakendus ekraanile mittemahtuvad vahekaardid **„Veel" rippmenüüsse**, kust
  need alati avada saab. Varem pidi mittemahtuvate vahekaartideni horisontaalselt
  kerima ja viimased jäid kättesaamatuks.

---

## 2026-09 — Liitvorm: välisriigi ettevõtte asukoht, läbisõidumõõdik, sünniaja sisestus

- **Liitvormil (koondvorm)** saab välisriigi veoettevõtte puhul nüüd
  **maakonna ja linna/valla käsitsi sisestada**. Kui ettevõtte asukohariik ei ole
  Eesti, asenduvad Eesti klassifikaatori rippmenüüd vabateksti väljadega —
  välismaist aadressi ei ole võimalik Eesti klassifikaatorist valida. Riigi
  vahetamisel need väljad tühjenevad.
- **Läbisõidumõõdiku näidu väli** lubab nüüd kuni 9-kohalise arvu (varem 8).
- **Sõidukijuhi ja meeskonnaliikme sünniaja** ning teiste käsitsi täidetavate
  kuupäevaväljade (sõiduki/haagise esmane registreerimine jm) sisestamisel
  lisatakse trükkides automaatselt punktid kujul `pp.kk.aaaa`, nii et käsitsi
  sisestus ei anna enam „Vigane kuupäev" viga. Sama muudatus rakendus ka
  välisrikkumise, tööinspektsiooni, hea maine, tehnoülevaatuse ja ADR
  kontrollvormidel.

---

## 2026-09 — Rooma I ja autojuhi lähetamise rikkumised sõidu- ja puhkeaja vormil

- **Autojuhi ja meeskonnaliikme sõidu- ja puhkeaja kontrollkaardi rikkumiste
  aknas** on taas valitavad **Rooma I lepingu rikkumine** (määrus 593/2008) ja
  **autojuhi lähetamisnõuete rikkumised** (direktiiv 2020/1057), samuti konduktori
  vanuse ja piiriületusriikide tähiste rikkumised. Need olid vormilt kadunud,
  kuna klassifikaatoris oli mitmel raskusastme kirjel sama sisemine kood ja
  rakendus kuvas neist ainult esimese.

---

## 2026-09 — Välisrikkumiste ja ADR rikkumiste klassifikaatorid 2016/403 järgi

- **Välisriigi rikkumise vormi ja tehnokontrolli vormide rikkumiste loendis**
  (`EU_INFRINGEMENT`) viidi 52 rikkumise raskusaste (MSI/VSI/SI) kooskõlla
  komisjoni määruse (EL) 2016/403 I lisaga. Suurem osa muudatustest tõstab
  sõidumeeriku (165/2014), kiiruspiiriku (92/6), juhtide koolituse (2003/59) ja
  lähetuse (2020/1057) rikkumisi kõrgemale astmele; osa ohtlike kaupade (2008/68)
  ja loomaveo (1/2005) ridu langeb "tõsiseks" (SI).
- **Ohtliku veose (ADR) kontrollvormil** täidetakse rikkumiste loend nüüd
  klassifikaatorist `DANGEROUS_GOODS_INFRINGEMENTS_NEW` (varem oli loend tühi,
  kuna klassifikaatorit ei olnud baasi kirjutatud). 24 rikkumist kolmes rühmas
  (2016/403 I lisa jaotis 9, direktiiv 2008/68/EÜ).
- Täielik kaardistus: `docs/andmehaldus/rikkumiste-klassifikaatorid-2016-403.md`.

---

## 2026-09 — Sõidu- ja puhkeaja rikkumiste raskusastmed 2016/403 järgi

- **Sõidu- ja puhkeaja nõuete rikkumiste aknas** viidi 39 rikkumise raskusaste
  (MI/SI/VSI/MSI) kooskõlla komisjoni määruse (EL) 2016/403 I lisaga
  (konsolideeritud redaktsioon 23.05.2022, sisaldab määruse 2022/694 muudatusi).
  Peamiselt puudutab see sõidumeeriku (määrus 165/2014) rikkumisi, mis on I lisas
  „kõige raskem rikkumine" (MSI), kuid olid varem märgitud „väga tõsiseks" (VSI) —
  näiteks kontrollimata töökojas kasutamine, sõidumeeriku mittekorrektne töö,
  salvestuslehtede väärkasutus, kontrollist keeldumine. Samuti täpsustati
  autojuhi lähetamise (direktiiv 2020/1057) ja Rooma I (määrus 593/2008)
  rikkumiste raskusastmed, mis olid varem kõik „kerge" (MI). Muudatus mõjutab
  uute rikkumiste salvestamist; varem salvestatud kontrollvormide andmed jäävad
  muutmata.
- Täielik loend (rikkumine, õigusakt, artikkel, vana ja uus raskusaste) on
  dokumendis `docs/andmehaldus/soidu-puhkeaeg-rikkumiste-klassifikaatorid.md`.

---

## 2026-09 — Compound vormi kuupäeva ja kellaaja käsitsi trükkimine

- **Compound vormi üldosas** saab nüüd kontrolli kuupäeva ja kontrolli aja
  käsitsi trükkida ainult numbritena — punktid kuupäevas (`31.03.2026`) ja
  koolon kellaajas (`12:00`) lisatakse automaatselt trükkimise ajal. Varem tuli
  eraldajad ise sisestada ja vale vormingu korral kuvati „Vigane kuupäev".
- Kuupäeva võib sisestada ka lühemalt: pärast väljalt lahkumist täidetakse
  puuduv aasta ise — `1209` → `12.09.<jooksev aasta>`, `031225` → `03.12.2025`.

---

## 2026-09 — Automaatne NCR teade korras sõidu- ja puhkeaja kontrollist

- **Kui autojuhi või meeskonnaliikme sõidu- ja puhkeaja kontrollkaart
  avalikustatakse tulemusega „Korras" ja sõiduk on välisriigi oma**, saadab
  süsteem öösel automaatselt NCR (kontrollitulemuse) teate sõiduki
  registreerimisriiki — ametnik ei pea seda enam käsitsi „Lisa NCR vorm"
  kaudu tegema.
- Teade saadetakse ainult siis, kui vedajal on tegevusloa koopia number
  (ERRU nõue). Negatiivse vastuvõtukinnituse või sidevea korral jääb NCR
  olekusse „Viga" ja ametnik saab selle käsitsi uuesti saata.
- Iga kontrolli kohta saadetakse teade ühe korra.

---

## 2026-09 — Äriregistri päringud üle X-tee turvaserveri

- **Äriregistri päringud** (ettevõtte lihtandmed, esindusõigused, detailandmed)
  käivad nüüd läbi reaalse X-tee turvaserveri, mitte enam otseühenduse kaudu
  `ariregxmlv6.rik.ee`-le. Eraldi Äriregistri kasutajanime/parooli (`AR_USERNAME`
  / `AR_PASSWORD`) ei ole enam vaja — juurdepääs käib X-tee ACL-i alusel.
- Kasutajale nähtavat käitumist see ei muuda; ettevõtte esindusõiguste kontroll
  ja ettevõtteotsing toimivad samamoodi.

---

## 2026-09 — Mootorsõiduki kategooria valiku paigutus

- **Ühendveo (ja seotud) vormil** on „Mootorsõiduki kategooria" raadionupud
  nüüd loetavamalt reastatud: N2 ja N3 esimesel real, M2 ja M3 teisel real,
  T-kategooriad (T1b–T4.3b) kolmandal real ning „Muu" neljandal real.

---

## 2026-09 — Sõidu- ja puhkeaja rikkumiste raskusastmed

- **Sõidu- ja puhkeaja nõuete rikkumiste aknas** saab nüüd valida ka need
  16 rikkumisliiki, millel varem „Vali" rippmenüü ei avanenud (nt „Keeldutakse
  kontrollist", „Konduktori vanuse alampiiri ei järgita", andmete esitamise
  rikkumised) — klassifikaatorisse lisati puuduvad raskusastme (MSI/VSI/SI/MI)
  kirjed.

---

## 2026-09 — Sõiduki tehnokontrolli vormi puudustvaliku modal

- **„Ei vasta nõuetele" puuduste valiku aknas** kuvatakse puudused nüüd
  koodi järgi õiges järjekorras (varem tagurpidi).

---

## 2026-08 — Autojuhi sõidu- ja puhkeaja kontrollvormi täiendused

Autojuhi (ja meeskonnaliikme) sõidu- ja puhkeaja kontrollvormil:

- **Veoklass ja ATP sõltuvad veoliigist.** „Veosevedu" korral on sõitjateveo
  veoklassid halliks tehtud; „Sõitjatevedu" korral on ATP kontroll ja
  ATP-veoklass halliks tehtud.
- **„Sõidu- ja puhkeaja nõuete täitmine" jääb nähtavaks ka „Korras" tulemuse
  korral** — politsei saab fikseerida „Rakendatakse"/„Ei rakendata"/„Ei
  kontrollitud", sõidumeeriku liigi ja kontrollitud päevade arvud.
- **Ühenduse tegevusloa rikkumised filtreeritud veoliigi järgi.** Sõitjateveol
  kuvatakse ainult sõitjateveo tegevusloa rikkumised, veoseveol ainult veoseveo
  omad. Sama tegevusloa kinnitatud ärakirja (veosevedu) ja tõestatud koopia
  (sõitjatevedu) puhul.
- **„Veose saatedokument" → „Veodokument".**
- **Sõiduki massi ja mõõtmete plokis** ei kuvata „mass" kaks korda.
- **Kontrolli tulemus:** üks põhiotsus (Korras / Hoiatus / Alustati
  väärteomenetlust) ja eraldi valikuline lisameede (Ettekirjutus / Juhtimiselt
  kõrvaldamine / Arest / Autovedu on katkestatud), mida saab rakendada koos
  hoiatuse või väärteomenetlusega.
- **Üldmenetluse korral** on „Viitenumber" asendatud väljaga „Väärteoasja number"
  ning see ei ole kohustuslik.
- **Uued väljad „Jõustunud otsus" ja „Menetluse lõpetamise alus"** — täidetakse
  automaatselt e-toimiku päringuga, kuvatakse kontrollkaardil loetavalt.

---

## 2026-08 — Sõidu- ja puhkeaja kontrollvormi mallid

- Ülalkirjeldatud autojuhi ja meeskonnaliikme sõidu- ja puhkeaja alamvormi
  täiendused rakenduvad **kõigile vormidele**, ka varem loodutele — eraldi
  vormimalli versiooni ei tõstetud, olemasolevad vormid saavad avamisel uue
  kuju.
- Kontrolli tulemuse uus „Lisameede" väli lisati tagasiulatuvalt igale vormile
  ja täideti iga vormi uusima seisu põhjal; varasemad seisud jäid muutmata.
- Klassifikaatorite tekstiparandused („tõestatud koopia" / „kinnitatud
  ärakiri", „Veose saatedokument" → „Veodokument") kehtivad kohe kõigil
  vormidel, sh Tööinspektsiooni aktil.

---

## 2026-08 — Transpordiameti kontrollkaart (TRAM)

- Uus **Transpordiameti kontrollkaart** autojuhi kontrolliks — töölaual nupp
  „Transpordiameti kontrollkaart" (nähtav vastava õigusega kasutajale).
- Kaart sisaldab üldosa ja autojuhi alamvormi; autojuht ei ole kohustuslik.
- Eraldi vorminumbri seeria `tram-AAAA-NNNNN`.
- Transpordiameti ja PPA kontrollkaardid on üksteisele nähtamatud (õiguste ja
  otsingu tasemel).

---

## 2026-09 — X-tee (e-toimik) päringute logi täiendus

- `xroad.xroad_integration_log` kirjed e-toimiku
  `AnnaIsikuKvalifikatsioonid` päringute kohta salvestavad nüüd XTR-ile
  saadetud **täieliku päringu** ja sealt saadud **täieliku toore vastuse**
  (varem salvestati vaid lühendatud kokkuvõte, nt „caseNumber=...").
- Muudatus puudutab avalikku e-toimiku otsingut (`v1/xroad/etoimik/
  kvalifikatsioonid`) ja kõiki nelja e-toimiku öist sünkiga cron-voogu
  (autojuht, tehnoülevaatus, SP-juht, TRAM).
# Teavituste täpsustamine

- ERRU NCR-i saabumisel luuakse eraldi desktop-teavitus nii korras kui
  rikkumisega kontrolli kohta; pealkiri sisaldab vedaja nime.
- ERRU NCR vastussõnum ja RSI teade kasutavad nõuetes määratud pealkirju;
  RSI pealkiri sisaldab sõiduki registreerimisnumbrit.
- Tehnokontrollvormide avalikustamisel hinnatakse raske rikkumise,
  erakorralise tehnoülevaatuse, veose kinnitamise mittevastavuse ja
  sõidukeelu tingimusi.
- Kabotaažveo kontrolli Postkasti teavitus kasutab halduses seadistatud
  malli ja adressaati; e-posti aadressi töövoogu ei kodeerita.
- Desktop-teavituste saajaid migratsioon ei määra. Need valitakse käsitsi
  teavituste haldusvaates.
- Teavituse sündmuse võti lubab sama vormi uue versiooni korduvavalikustamisel
  uue teavituse, kuid väldib sama alliksündmuse tehnilist duplikaati.

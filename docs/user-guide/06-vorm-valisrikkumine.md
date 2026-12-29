# Välisriigis toimunud rikkumise akt

Ametlik nimetus töölaual ja loendites: **Välisriigis teostatud autoveoalase
kontrolli kontrollkaart**. Vormi kasutatakse siis, kui välisriigi pädev asutus
edastab Transpordiametile teate liiklusrikkumisest, mille on välisriigis toime
pannud Eesti vedaja või tema juht.

## Vormi eesmärk

- Dokumenteerida välisriigis tuvastatud rikkumine
- Määrata üks või mitu sanktsiooni ja soovitatav meede
- Salvestada rikkumise detailid (sõiduk, juht, ettevõte)
- Jälgida haldusmenetluse käiku (KLIM, AKVK, komisjoni otsus)
- Edastada andmed statistikaks ja riskihindamiseks

## Kust vorm avada

**Töölaud → plokk „Vormid" → kaart „Välisriigis teostatud autoveoalase kontrolli
kontrollkaart" → nupp „Täida →"**

Vorm nõuab õigust `foreign_violation_form.write`. Olemasoleva vormi saab avada
otse aadressilt `/control-forms/foreign-violation/:id`.

Kaardi saab luua ka saabunud NCR-teatest, siis on teate andmed kaardil juba
täidetud. Vt [Kaardi loomine NCR-teatest](#kaardi-loomine-ncr-teatest).

## Kaardi loomine NCR-teatest

1. Avage **Menüü → Kontrollitulemuse teated NCR** ja valige saabunud teade.
2. Kui teade ootab vastust ja teil on vastamise õigus (`ncr.respond`), täitke plokk
   **„Vastuse sisu"** ja klõpsake **Salvesta**. Nupp kaardi loomiseks ilmub alles
   pärast vastuse mustandi salvestamist. Vastust ei pea enne kaardi loomist ära saatma.
3. Klõpsake lehe lõpus nuppu **„Loo välisriigis teostatud autoveoalase kontrolli
   kontrollkaart"**.

![NCR-teate lõpus on nupp kontrollkaardi loomiseks](images/06-vorm-valisrikkumine/02-ncr-loo-kontrollkaart.png)

Kaart luuakse ja salvestatakse kohe ning avaneb muutmiseks. Teatest kantakse üle
saatnud riik ja asutus, kontrolli kuupäev, ettevõtte nimi, sõiduki registreerimismärk
ja riik, tegevusloa number, kergemate rikkumiste arv ning rasked rikkumised koos
karistustega. Ühest teatest saab luua ühe kaardi: hiljem on teate juures selle asemel
nupp **„Ava välisriigis teostatud autoveoalase kontrolli kontrollkaart"**.

Et teade ja kaart oleksid korraga nähtavad, klõpsake nupu kõrval olevat väikest
ikooninuppu: kaart luuakse või avatakse uues aknas ning teade jääb lahti. Kui brauser
uue akna avamise blokeerib, luuakse kaart ikkagi ja see avaneb samas aknas.

### Teate andmed väljade all

Väljade all on väikeses hallis kirjas teates olnud algne väärtus („NCR: …"). Esimese
ploki lõpus on teate number, kuupäev, päringu allikas ja eesmärk ning kontrolli tulemus.

![Teate algsed andmed kaardi väljade all](images/06-vorm-valisrikkumine/03-ncr-andmed-kaardil.png)

![Teatest üle kantud sõiduki andmed ja tegevusloa number](images/06-vorm-valisrikkumine/04-ncr-soiduk-ja-luba.png)

Välja saab muuta. Teates olnud väärtus jääb selle all nähtavale nii muutmisel kui ka
hilisemal vaatamisel.

![Ettevõtte nimi on muudetud, teates olnud nimi on välja all alles](images/06-vorm-valisrikkumine/06-ncr-muudetud-vali.png)

### Rikkumised ja karistused

Teates olnud rasked rikkumised on EL rikkumiste loendis märgitud. Valitud rikkumise
andmed on kohe selle rikkumise all: rikkumise ja selle tuvastamise kuupäev
ning edasikaebamise võimalus.

Esimene teates määratud karistus on valitud väljal **„Rakendatud sanktsioon"**,
ülejäänud plokis **„Lisasanktsioonid"**. Iga määratud ja taotletud karistuse üksikasjad
on hallis kirjas eraldi real.

![Teatest üle kantud rikkumise andmed, sanktsioon ja lisasanktsioon](images/06-vorm-valisrikkumine/05-ncr-rikkumine-ja-karistused.png)

Teates ei ole kõiki kaardi andmeid. Lisage ise näiteks ettevõtte registrikood, juhi nimi
(kaardil on esialgu „–") ning kontrolli kellaaeg ja aadress.

## Vormi osad ja kohustuslikud väljad

Vorm on jagatud kaartideks. Allpool on iga kaardi väljad. Kui välja juures on tärn `*`, on see kohustuslik.

![Välisriigi rikkumise vormi loomisvaade](images/06-vorm-valisrikkumine/01-loomisvaade.png)

### 1. Teate saatja andmed

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Teate saatnud riik (`reportingCountryCode`) | Jah | Valige riik, kust teade tuli |
| Teate saatnud pädeva asutuse nimetus (`reportingAuthority`) | Jah | Asutuse nimi, kuni 600 tähemärki |

### 2. Kontrolli aeg ja koht

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Kontrolli kuupäev (`inspectionDate`) | Jah | Kuupäev, mil kontroll toimus |
| Kontrolli kellaaeg (`inspectionTime`) | Ei | Kellaaeg HH:MM formaadis |
| Kontrolli aadressirida 1 (`inspectionAddressLine1`) | Ei | Kuni 300 tähemärki |
| Kontrolli aadressirida 2 (`inspectionAddressLine2`) | Ei | Kuni 300 tähemärki |
| Kontrolli piirkond (`inspectionRegion`) | Ei | Kuni 100 tähemärki |
| Kontrolli linn (`inspectionCity`) | Ei | Kuni 100 tähemärki |
| Kontrolli riik (`inspectionCountryCode`) | Ei | Valik riikide loendist |

### 3. Ettevõtte info

Ettevõtte andmeid saab otsida registrikoodi või nime järgi. Otsingunupp täidab leitud ettevõtte andmed vormi.

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Registrikood (`companyRegCode`) | Ei | 20 tähemärki |
| Ettevõtte nimi (`companyName`) | Ei | Kuni 300 tähemärki |
| Ettevõtte riik (`companyCountryCode`) | Ei | Valik riikide loendist |
| Aadressirida 1 (`companyAddressLine1`) | Ei | Kuni 300 tähemärki |
| Aadressirida 2 (`companyAddressLine2`) | Ei | Kuni 300 tähemärki |
| Linn (`companyCity`) | Ei | Kuni 100 tähemärki |
| Postiindeks (`companyPostalCode`) | Ei | Kuni 20 tähemärki |

### 4. Juhi info

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Juhi eesnimi (`driverFirstName`) | Ei | Kuni 200 tähemärki |
| Juhi perekonnanimi (`driverLastName`) | Ei | Kuni 200 tähemärki |

### 5. Sõiduki info

Sõiduki andmeid saab otsida registreerimismärgi järgi. Otsing kasutab X-tee liidest.

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Registrinumber (`vehicleRegNr`) | Ei | Kuni 20 tähemärki |
| Mark (`vehicleMake`) | Ei | Kuni 100 tähemärki |
| Mudel (`vehicleModel`) | Ei | Kuni 100 tähemärki |
| Sõiduki riik (`vehicleCountryCode`) | Ei | Valik riikide loendist |
| VIN (`vehicleVin`) | Ei | Kuni 17 tähemärki |
| Esmane registreerimine (`vehicleFirstRegistration`) | Ei | Kuupäev |
| Keretüüp (`vehicleBodyType`) | Ei | Kuni 50 tähemärki |

### 6. Ühenduse tegevusloa, selle kinnitatud ärakirja või tõestatud koopia number

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Number (`licenceCopyNumber`) | Ei | Kuni 100 tähemärki; number otsitakse majandustegevuse registrist (MTR), vt allpool |

Kui vormil on Eesti vedaja 8-kohaline registrikood ja sõiduki registreerimisnumber, otsib süsteem tegevusloa numbri ise MTR-ist. Nupp **Otsi** kordab päringut. Välja all on näha, mis number oli NCR-teatel („NCR:“) ja mis on MTR-is („MTR:“).

- **Väli on tühi** – sinna täidetakse MTR-i number.
- **Väljal on juba number** (teatest või käsitsi sisestatud) – seda üle ei kirjutata. Kui MTR-i number erineb, kuvatakse hoiatus ja nupp **Kasuta MTR-i numbrit**.
- **Välisriigi vedaja** – automaatset päringut ei tehta, sest MTR-is on ainult Eesti vedajad.

### 7. Rikkumise kirjeldus

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Rikkumise kirjeldus (`violationDescription`) | Ei | Vaba tekst |
| Väiksemate rikkumiste arv (`minorViolationsCount`) | Ei | Arv (0–999) |

### 8. Kontrolli tulemus

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Rakendatud sanktsioon (`sanctionCode`) | Jah | **Üks** valik (raadionupp): Korras, Hoiatus, Kabotaažveo ajutine keelamine, Trahv, Liiklemiskeeld, Sõiduki kasutamise takistamine, Muu |
| Lisasanktsioonid (`additionalSanctionCodes`) | Ei | Nupp **„+ Lisa sanktsioon"** avab märkeruutude loendi ülejäänud sanktsioonidega — korraga saab märkida mitu |
| Märkused (`sanctionNotes`) | Ei | Vaba tekst |

### 9. Soovitatav meede

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Soovitatav meede (`recommendedMeasureCode`) | Jah | Valik: PUUDUVAD, HOIATUS, ÜHENDUSE TEGEVUSLOA PEATAMINE, ÜHENDUSE TEGEVUSLUBA KEHTETUKS, TEGEVUSLOA ARAKIRJADE PEATAMINE, TEGEVUSLUBA KEHTETUKS, JUHITUNNISTUSEST KEELDUMINE, JUHITUNNISTUS KEHTETUKS, MUU |
| Soovitatava meetme täpsustus (`recommendedMeasureNotes`) | Ei | Vaba tekst; kuvatakse, kui meede on „Muu" |
| Üldised märkused (`recommendedMeasureGeneralNotes`) | Ei | Vaba tekst |

### 10. Sisestamise kuupäev

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Sisestamise kuupäev (`dataEntryDate`) | Jah | Kuupäev |

### 11. Inspektori info

| Väli | Kohustuslik | Selgitus |
|---|---|---|
| Eesnimi (`inspectorFirstName`) | Jah | Kuni 100 tähemärki |
| Perekonnanimi (`inspectorLastName`) | Jah | Kuni 100 tähemärki |
| Asutus (`inspectorOrganisationId`) | Jah | Valik organisatsioonide loendist |
| Ametinimetus (`inspectorProfession`) | Ei | Kuni 100 tähemärki; eeltäidetud kasutaja profiilist |

### 12. EL rikkumiste loend

Jaotist avades kuvatakse EL määruse rikkumiste loend, mis on jagatud rühmadesse
MSI, VSI, SI, MI. Valida saab mitu rikkumist (märkeruudud). Need väärtused ei ole
vormi täitmiseks kohustuslikud, kuid on olulised riskihindamiseks.

### 13. Haldusmenetlus

See plokk on nähtav **Transpordiameti ja Kliimaministeeriumi ametnikule ning süsteemi- ja asutuse administraatorile**. Siia märgitakse raske
autoveoalase rikkumise haldusmenetluse käik.

| Väli | Selgitus |
|---|---|
| KLIM selgitustaotluse kuupäev (`klimClarificationDate`) | Kuupäev |
| Vedaja seletuse kuupäev (`carrierExplanationDate`) | Kuupäev |
| Karistus kehtib kuni (`penaltyValidUntil`) | Kuupäev |
| Järgmise komisjoni koosolek (AKVK) (`akvkNextMeetingDate`) | Kuupäev |
| Viimase komisjoni otsuse kuupäev (`commissionLastDecisionDate`) | Kuupäev |
| Otsus (`adminProcedureDecision`) | Vaba tekst |
| Kehtetu või menetletud (`penaltyExpiredOrProcessed`) | Märkeruut |

### 14. Kontrolliga seotud failid

Failide plokk („Laadi üles fail") on nähtav kogu aeg. Faile saab lisada alles
pärast esimest salvestamist. Vt [Failide lisamine](14-failide-lisamine.md).

### 15. Teavitused

Kaardi lõpus on plokk **„Teavitused"** kahe märkeruuduga. Märkige soovitud ruut ja
klõpsake **Salvesta** — märge salvestub kaardile, kuid teavitust veel **ei saadeta**.
Teavitus saadetakse alles kaardi **avalikustamisel**. Märge jääb kaardile alles:
kui kaarti hiljem muudetakse ja uuesti avalikustatakse, saadetakse teavitus
uuesti. Saadetud teavitust ei saa tühistada; varasemad saatmised on näha ploki
all („Varasemad saatmised").

| Märge | Toiming avalikustamisel |
|---|---|
| Saabus välisriigi pädeva asutuse ettepanek vedaja kontrollimiseks. Edasta teavitus tööinspektorile. (`foreignAuthorityProposal`) | Saadab e-kirja tööinspektorile |
| Teavita vedajat rikkumisest (`notifyCarrier`) | Saadab veoettevõttele mallipõhise teate Postkast 2.0 kaudu |

## Vormi salvestamine ja kinnitamine

Vorm läbib kolm olekut: **Salvestatud → Kinnitatud → Avalikustatud**.

1. Täitke kohustuslikud väljad ja klõpsake **Salvesta** (staatus *Salvestatud*).
2. Klõpsake **Kinnita** — nõuab kõigi kohustuslike väljade täitmist.
3. Klõpsake **Avalikusta**.

Kinnitatud ja avalikustatud vormi saab õigusega `foreign_violation_form.write` uuesti avada nupuga **Muuda**;
iga muudatus tõstab versiooninumbrit.

## Haldusmenetluse elutsükkel

Haldusmenetluse plokk (sektsioon 13) on mõeldud raske autoveoalase rikkumise menetluse käigu jälgimiseks. Kõik haldusmenetluse väljad täidab **ametnik käsitsi** — automaatset süsteemi siin ei ole.

| Etapp | Tegevus |
|-------|---------|
| KLIM selgitustaotlus | Märkige kuupäev, millal Kliimaministeeriumile selgitustaotlus saadeti |
| Vedaja seletus | Märkige kuupäev, millal vedaja seletuse tähtaeg möödus |
| Karistuse kehtivus | Märkige karistuse kehtivuse lõpukuupäev ja vajaduse korral „Kehtetu või menetletud" |
| AKVK koosolek | Märkige järgmise autoveo koordineerimise komisjoni (AKVK) koosoleku kuupäev |
| Komisjoni otsus | Märkige viimase komisjoni otsuse kuupäev ja otsuse sisu |

Pärast avalikustamist saab ametnik saata teavitusi (sektsioon 15): vedajale Postkast 2.0 kaudu ja/või tööinspektorile e-kirja teel.

## Otsing

Vormiotsingus (menüü **Otsing**) on välisriigi rikkumise kontrollkaardil kaks
lisafiltrit: **teatav riik** (teate saatnud riik) ja **sanktsioon**.

## Nipid

- Kasutage otsingunuppe ettevõtte ja sõiduki andmete automaatseks täitmiseks.
- Nime järgi ettevõtte otsingul kantakse üle ka registrikood.
- Kontrolli kellaaja väljal tekib koolon tunni ja minuti vahele automaatselt.
- EL rikkumiste raskusastmed (MSI/VSI/SI/MI) mõjutavad ettevõtte riskiskoori.
- Süsteem hoiatab, kui sama ettevõtte, sõiduki ja kuupäevaga vorm on juba olemas.

## PDF-printimine

Vormi toimingute juures on nupp **„Prindi"**. Salvestatud vormil saab valida
**„Prindi täidetud vorm"** või **„Prindi tühi vorm"**. Uuel salvestamata vormil
saab alla laadida tühja blanketi. Varasema versiooni vaatamisel sisaldab
täidetud PDF valitud versiooni andmeid.

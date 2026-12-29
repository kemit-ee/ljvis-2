# PPA 2: vedaja, veokorraldusjuhi ja tegevjuhi karistamise vorm

Lahenduse kirjeldus. Alus: lisatööde lähteülesanne (09.11.2026, täiendatud
11.11.2026), PPA ettepanek 2. Vorm on ehitatud siinsete vaikevariantidega;
PPA vastused dokumendi lõpus olevatele küsimustele on veel saamata.

## Lühidalt

- Tehakse **iseseisev vorm**, mitte koondkontrollkaardi alamvorm. Vormi saab siduda
  koondkontrollkaardiga, kuid seos ei ole kohustuslik.
- **Üks vorm on ühe karistatava ja ühe menetluse kohta.** Kui karistatakse nii
  ettevõtet kui ka veokorraldusjuhti, tehakse kaks vormi.
- Rikkumiste osa tuleb autojuhi sõidu- ja puhkeaja kontrollkaardilt, elutsükkel ja
  e-toimiku päring Transpordiameti ning Tööinspektsiooni vormide eeskujul.
- Uued õigused ja eraldi kasutajagrupp. Liiklusjärelevalve ametnik ei pea vormi nägema.

## Miks iseseisev vorm

| Variant | Hinnang |
|---|---|
| **A. Iseseisev vorm, seos koondkaardiga valikuline (soovitus)** | Menetleja töötab omas tempos. Teeäärse kontrolli kaart ei jää avalikustamata selle taha, et ettevõtte menetlus kestab. Sobib ka juhul, kui teeäärset kontrolli ei olnud. |
| B. Koondkaardi uus alamvorm | Koondkaart avalikustub alles siis, kui kõik alamvormid on avalikustatud, seega hoiaks pikk menetlus kinni kogu kaarti. Teise grupi menetleja vajaks ligipääsu võõrale kaardile. |
| C. Autojuhi kaardile lisaväljad | Ühel kaardil oleks mitu karistatut ja mitu menetlust. E-toimiku otsust ei saaks üheselt siduda. |

## Vormi väljad

| Plokk | Väljad |
|---|---|
| Karistatav | Liik: juriidiline isik, veokorraldusjuht või tegevjuht. Juriidiline isik: registrikood, nimi, aadress (äriregistrist). Füüsiline isik: isikukood, ees- ja perekonnanimi (rahvastikuregistrist); välisriigi isikul nimi ja sünniaeg |
| Vedaja | Ettevõte, mille tegevusega rikkumine seondub: registrikood, nimi, riik, tegevusloa number. Juriidilise isiku puhul sama, mis karistatav |
| Seotud kontroll | Koondkontrollkaardi number (otsinguga, valikuline). Seotud kaardilt täidetakse ette vedaja, sõiduk, kontrolli kuupäev ja rikkumised, mida menetleja saab muuta |
| Rikkumised | Samad EL määruste plokid ja MSI/VSI/SI/MI raskusastmed nagu autojuhi kaardil, rikkumise kuupäev või ajavahemik |
| Menetlus | Kiir- või üldmenetlus, viitenumber või asja number, alustamise kuupäev, menetleja ja üksus |
| Otsus (e-toimikust) | Jõustunud otsus ja menetluse lõpetamise alus, ainult loetav |
| Muu | Märkused, failid |

## Elutsükkel ja e-toimik

Salvestatud → kinnitatud → avalikustatud. Kinnitatud vormi otsust küsib automaatne
e-toimiku päring ja jõustunud otsuse korral vorm avalikustatakse. Käsitsi
avalikustamine toimib nagu teistel vormidel.

- **Füüsiline isik:** olemasolev päring `AnnaIsikuKvalifikatsioonid` sobib muutmata.
- **Juriidiline isik:** meie praegusel päringul ei ole registrikoodi välja, ainult
  viitenumber, asja number ja füüsilise isiku andmed. Tuleb proovida, kas e-toimik
  vastab ainult viite- või asja numbriga. Kui ei, on varuvariant
  `LeiaIsikuteKehtivadKaristused`, mis võtab registrikoodi vastu ja on LJVIS-is olemas.
  **See on töö suurim tehniline risk ja tuleb proovida enne ehitamist.**

## Õigused

- `carrier_penalty_form.read` ja `carrier_penalty_form.write`.
- Uus kasutajagrupp „PPA vedaja menetleja" nende õigustega, lisaks koondkaardi
  lugemisõigus, et seotud kontrolli andmeid näha.
- Menetleja näeb oma vorme, üksuse ja asutuse vormide nägemine käib olemasolevate
  `control_form.view_unit` ja `control_form.view_organisation` õigustega.

## Mõju ülejäänud süsteemile

- **Riskiskoor:** soovitus on esimeses etapis vormi **mitte arvestada**. Sama rikkumine
  on enamasti juba autojuhi kaardil ja läheks kaks korda arvesse.
- **Teavitused:** avalikustamisel tekib raske rikkumise sisemine teavitus samadel
  tingimustel nagu teistel vormidel.
- **Lisaks:** töölaud koos tähtaja ületanud vormide punase märkega, vormiotsing ja
  eksport, väljatrükk, arhiveerimine, andmejälgija, auditilogi, ettevõtja vaade,
  Tableau vaated ja juhendid.

## Etapid

1. **Proov ja kokkulepe:** e-toimiku päring juriidilise isiku kohta, vastused allolevatele küsimustele.
2. **Põhivorm:** andmebaas, õigused ja grupp, loomine, muutmine, kinnitamine, avalikustamine.
3. **Seosed:** eeltäide koondkaardilt, äriregistri ja rahvastikuregistri päringud, automaatne e-toimiku päring.
4. **Ülejäänud süsteem:** töölaud, otsing, väljatrükk, teavitused, arhiiv, juhendid.

## Küsimused PPA-le ja Kliimaministeeriumile

| # | Küsimus | Meie ettepanek |
|---|---|---|
| 1 | Kas vorm on iseseisev või koondkaardi osa? | Iseseisev, seos valikuline |
| 2 | Kas ühel vormil on üks või mitu karistatavat? | Üks |
| 3 | Kas vorm mõjutab vedaja riskiskoori? | Esialgu ei, et vältida topeltarvestust |
| 4 | Kas „tegevjuht" on ainult äriregistri juhatuse liige või ka muu vastutav isik? | Lubada mõlemad, ettepanek äriregistrist |
| 5 | Kas vedaja näeb avalikustatud vormi ettevõtja vaates, ka siis, kui karistatud on füüsiline isik? | Juriidilise isiku vormi jah, füüsilise isiku oma ei |
| 6 | Kas menetlustähtajad on samad (15 päeva kiirmenetlus, 45 päeva üldmenetlus)? Mis kuupäevast? | Samad, menetluse alustamisest |
| 7 | Kes kuulub uude gruppi ja kas teised PPA ametnikud võivad vormi lugeda? | Ainult uus grupp |

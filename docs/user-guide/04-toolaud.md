# Töölaud

Töölaud on süsteemi avaleht pärast sisselogimist. Pealkirja all kuvatakse Teie
roll ja organisatsioon (nt „Super Admin · Politsei- ja Piirivalveamet").

![Ametniku töölaud](images/04-toolaud/01-toolaud.png)

Ametniku töölaud koosneb kahest uue kontrolli alustamise plokist (**Koondvorm**
ja **Vormid**) ning nende all olevast **kahest pooleliolevate kontrollide
tabelist** — „Töös olevad koondvormid" ja „Töös olevad vormid".

## Koondvorm

Vasakpoolne plokk **Koondvorm** on mõeldud tee ääres tehtava
koondkontrolli alustamiseks. Plokis on:

- **koondvormi kaart** — „Veondusjärelevalve ja sõiduki tehnoseisundi
  kontrollkaart";
- **märkeruutude loend „Vali kontrollvorm(id) *"** — milliseid alamvorme
  koondvormi juurde kohe luua (nt *Mootorsõiduki tehnonõuetele vastavuse
  kontrollvorm*, *ADR kontrollvorm*, *Autoveo katkestamine*). Kuvatakse ainult
  need alamvormid, mille loomiseks Teil on õigus;
- **nupp „Täida →"** — avab uue koondvormi valitud alamvormidega.

Enne koondvormi avamist tuleb valida **vähemalt üks** kontrollvorm — muidu on
nupp „Täida →" kättesaamatu ja kuvatakse vihje „Vali vähemalt üks kontrollvorm".

## Vormid

Parempoolne plokk **Vormid** loetleb iseseisvad (koondvormi väliselt
täidetavad) vormitüübid eraldi kaartidena, nt:

- Tööinspektsiooni kontrollkaart;
- Välisriigis teostatud autoveoalase kontrolli kontrollkaart;
- Hea maine nõuetele mittevastavaks tunnistatud veokorraldusjuht;
- Transpordiameti kontrollkaart.

Iga kaardi nupp **„Täida →"** avab vastava tühja vormi.

> Kui Teie õigused katavad ainult ühe ploki vorme, kuvatakse ainult see plokk.

## Mina / Organisatsioon

Mõlema tabeli kohal on lüliti **Mina / Minu prefektuur / Organisatsioon**, mis
valib, kas kuvatakse ainult Teie enda pooleliolevad vormid, Teie struktuuriüksuse
(PPA puhul prefektuuri) ametnike vormid või kõigi Teie organisatsiooni ametnike
vormid. Valik „Minu prefektuur" on nähtav grupi juhile (õigus
`control_form.view_unit`) ja „Organisatsioon" õigusega `control_form.view_organisation`.
Prefektuuri alluvate vormid on nähtavad ka otsingus ja vormi avamisel; muuta saab neid
vormi enda õigustega (kinnitatud ja avalikustatud vormi õigusega `control_form.edit_locked`).

## Töös olevad koondvormid

Esimene tabel **Töös olevad koondvormid** koondab kõik pooleliolevad
koondkontrollid. Read on **grupeeritud koondvormi kaupa**: iga koondvormi
esimene rida kannab põhivormi (üldosa) andmeid ning selle alla on **taandega**
loetletud selle koondvormi alamvormid.

![Töös olevad koondvormid](images/04-toolaud/02-toolaud-tabel.png)

| Veerg | Sisu |
|---|---|
| **Kuupäev** | Kontrolli toimumise kuupäev |
| **Kellaaeg** | Kontrolli toimumise kellaaeg |
| **Sõiduk** | Sõiduki registreerimismärk |
| **Autojuht / Ettevõte** | Juhi nimi; kui see puudub, ettevõtte nimi |
| **Vorm** | Vormi number koos versiooniga (nt `KOOND-2026-4003/1`) |
| **Nimetus** | Vormi tüübi nimi (koondvorm või alamvormi liik) |
| **Staatus** | Vormi hetkeseis (*Salvestatud*, *Kinnitatud*, *Avalikustatud*) |
| **Avalikustatud** | Koondvormi real: mitu alamvormi on avalikustatud (nt `0/2`) |

Iga rea lõpus on link **„Jätka →"**, mis avab vormi täitmiseks/vaatamiseks.

## Töös olevad vormid

Teine tabel **Töös olevad vormid** loetleb pooleliolevad **iseseisvad** vormid
(need, mida täidetakse koondvormist eraldi — tööinspektsiooni kontrollkaart,
välisriigi rikkumise kontrollkaart, hea maine vorm, Transpordiameti
kontrollkaart). Ühtegi grupeeringut siin ei ole — iga rida on üks vorm.

![Töös olevad vormid](images/04-toolaud/04-toolaud-vormid-tabel.png)

| Veerg | Sisu |
|---|---|
| **Kuupäev** | Kontrolli / sisestamise kuupäev |
| **Kellaaeg** | Kontrolli kellaaeg |
| **Sõiduk** | Sõiduki registreerimismärk (kui vorm seda sisaldab) |
| **Vorm** | Vormi number koos versiooniga |
| **Nimetus** | Vormi tüübi nimi |
| **Staatus** | Vormi hetkeseis |

Rea lõpus on link **„Jätka →"**. Tabeli all olev link **„Vaata kõiki vorme →"**
avab vormide koondotsingu.

Mõlemat tabelit saab **sorteerida** veeru päisele klõpsates. Kui pooleliolevaid vorme ei ole,
kuvatakse tabeli asemel vastav teade.

### Väärteomenetluse tähtaeg

Salvestatud või kinnitatud kontrollkaardi rida on **punane**, kui menetluse tähtaeg
on käes või möödas. Tähtaega loetakse sõiduki kontrolli kuupäevast:

| Menetluse liik | Rida läheb punaseks |
|---|---|
| Kiirmenetlus | 15. päeval |
| Üldmenetlus | 45. päeval |

Punane rida tähendab, et menetluse tähtaeg on käes. Sõidu- ja puhkeaja vormil ning
Transpordiameti kontrollkaardil tasub siis üle kontrollida autojuhi nimi või sünniaeg
ja väärteomenetluse viitenumber või asja number: vigaste andmete korral ei leia
e-toimiku päring otsust üles. Reegel kehtib koondvormi alamvormidele (punane on ka
koondvormi rida) ja Transpordiameti kontrollkaardile. Lühimenetlusel tähtaega ei ole.

## Kodaniku töölaud

Ettevõtja esindaja (kodaniku vaade) näeb töölaual kahte plokki:

- **Minu ettevõtted** — esindatavate ettevõtete kontrollide loend ja riskitase;
- **Minu protokollid** — vormid, kus esindaja on osaline.

![Kodaniku töölaud](images/04-toolaud/03-kodaniku-toolaud.png)

## Töövoo algus

```mermaid
flowchart LR
    A[Töölaud] --> B["Koondvorm: vali alamvormid + Täida"]
    A --> C["Vormid: vali tüüp + Täida"]
    A --> D["Töös olevad koondvormid: Jätka"]
    A --> F["Töös olevad vormid: Jätka"]
    B --> E[Täida ja salvesta vorm]
    C --> E
    D --> E
    F --> E
```

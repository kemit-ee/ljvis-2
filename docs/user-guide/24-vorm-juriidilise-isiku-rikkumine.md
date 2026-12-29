# Juriidilise isiku rikkumise vorm

Vormile kannab PPA menetleja juriidilise isiku (vedaja), veokorraldusjuhi või tegevjuhi karistamise veondusreeglite rikkumise eest. Autojuhi rikkumised käivad endiselt koondkontrollkaardile.

Ühel vormil on üks karistatav. Kui sama kontrolli eest karistatakse nii vedajat kui ka veokorraldusjuhti, täitke kaks vormi.

## Kust vorm avada

**Töölaud → plokk „Vormid" → kaart „Juriidilise isiku rikkumise vorm" → „Täida →"**

Vormi täitmiseks on vaja õigust `carrier_penalty_form.write`, vaatamiseks `carrier_penalty_form.read`. Õigused annab kasutajagrupp „PPA vedaja menetleja“. Kui kaarti töölaual ei ole, pöörduge oma asutuse halduri poole.

## Vormi osad ja väljad

Tärniga `*` väli on kohustuslik.

### 1. Seotud kontroll

Kui rikkumine selgus teel toimunud kontrollis, sisestage **koondkontrollkaardi number** ja vajutage **Otsi ja täida**. Vormile kanduvad vedaja andmed, kontrolli kuupäev, sõiduki number ning juhi ja meeskonnaliikme vormi sõidu- ja puhkeaja rikkumised. Kontrollige andmed üle ja eemaldage rikkumised, mis karistatavat ei puuduta.

Leitakse ainult kaardid, mida Teil on õigus näha. Osa võib jätta tühjaks.

### 2. Vedaja

Ettevõtte nimi ja registrikood on kohustuslikud. Registrikoodi järgi täidab nupp **Otsi** nime ja aadressi äriregistrist.

### 3. Karistatav

Valige, kas karistatakse juriidilist isikut, veokorraldusjuhti või tegevjuhti.

- **Juriidiline isik**: täiendavaid andmeid vaja ei ole, karistatav on vedaja.
- **Veokorraldusjuht või tegevjuht**: sisestage ees- ja perekonnanimi ning isikukood. Kui isikukoodi ei ole, sisestage sünniaeg. Isikukoodi järgi täidab nupp **Otsi** nime rahvastikuregistrist. Nupp **Otsi ettevõttega seotud isikud** pakub isikuid äriregistrist.

### 4. Rikkumised

Sisestage rikkumise kuupäev või periood ja lisage rikkumised kolmest rühmast: sõidu- ja puhkeaeg, Rooma I leping ning autojuhi lähetamine. Salvestada saab ka ilma rikkumiseta, kinnitada mitte.

### 5. Menetlus

Valige menetluse liik ja sisestage viitenumber, alustamise kuupäev, menetleja nimi ja üksus. Kui menetlust ei alustatud, valige **Menetlust ei alustatud**.

## Vormi olekud

| Olek | Mida saab teha |
|---|---|
| Salvestatud | Muuta, kinnitada, kustutada |
| Kinnitatud | Oodata jõustunud otsust, avalikustada |
| Avalikustatud | Vaadata ja välja trükkida |

Kinnitatud vormi saab muuta ainult lukustatud vormi muutmise õigusega. Selle vormi avalikustamine tähendab, et menetlus on lõppenud. Vormi näevad ka siis ainult selle vormi lugemisõigusega kasutajad.

## Jõustunud otsus

- **Veokorraldusjuht ja tegevjuht**: süsteem küsib jõustunud otsuse e-toimikust automaatselt iga kolme tunni järel. Kui otsus on jõustunud, avalikustatakse vorm ise.
- **Juriidiline isik**: e-toimikust automaatselt küsida ei saa, sest päring ei võta registrikoodi. Otsuse või menetluse lõpetamise aluse sisestab kinnitatud vormile karistusregistri õigusega kasutaja. Seejärel saab vormi avalikustada.

Isiku kehtivaid karistusi saab vormilt küsida samamoodi nagu teistelt kontrollkaartidelt.

## Mida vorm mõjutab

- Vorm on kontrollkaartide otsingus tüübiga „Juriidilise isiku rikkumise vorm“ ja töölaual tööde loendis.
- Kui vormil on MSI, VSI, SI või MI rikkumine, saavad määratud kasutajad avalikustamisel raske rikkumise teavituse.
- Ettevõtte riskiskoori vorm ei mõjuta.

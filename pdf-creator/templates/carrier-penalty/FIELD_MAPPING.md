# carrier-penalty väljaallikad

Ruuter kasutab mallikoodi `carrier-penalty` ja edastab andmed võtmes `carrierPenaltyForm`.
Täidetud väljatrükk nõuab vormi `id` väärtust; tühi väljatrükk ignoreerib kogu
edastatud vormiandmestikku.

## Kaetus

- Karistatav, vedaja, seotud kontroll, rikkumised, menetlus ja selle tulemus.
- Juriidilise isiku vormil isiku lahtreid ei trükita.
- Rikkumised trükitakse samade nimetustega nagu juhi vormil
  (`templates/drive-rest-form/violations.json`); tundmatu kood jääb koodiks.
- Kuupäevad vormindatakse kujule `DD.MM.YYYY`.
- Pikk vabatekst viiakse automaatselt nummerdatud lisalehele.
- Manuste sisu PDF-i ei kopeerita.

# XTR release image

`Dockerfile` võtab aluseks avaldatud XTR image'i (`0.6.1-rc`, fikseeritud digest) ning lisab
`DSL/xtr` ja LJVIS1 SOAP-lepingu (`docker/xtr-inbound/wsdl`).

Varem ehitati siin XTR-i fikseeritud upstream-commitist XML-parseri paigaga, sest `0.5.0-rc` ei
dekodeerinud standardseid XML-olemeid (`&quot;` jt) ja tagastas `upstream_xml_parse_error`.
Upstream-parandus (turnerrainer/XTR#37) on `0.6.1-rc`-s, seega lähtekoodiehitus ja plaaster on eemaldatud.

## Kontrollimine

```bash
docker build -f docker/xtr/Dockerfile -t ljvis-xtr:local .
python3 tests/xtr/xml_entities_test.py --image ljvis-xtr:local
```

Test kasutab ainult sünteetilisi andmeid. Test kontrollib standardolemeid, ühekordset
dekodeerimist, tühikute säilimist, SOAP-veavastust ja kohandatud olemite keeldu. CI jooksutab
sama testi teenuse `xtr-inbound` vastu enne Postmani API testikogusid.

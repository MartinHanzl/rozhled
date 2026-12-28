# Rozhled

Vygeneruje náhodné téma (obor, slovo, slovní spojení, zkratku nebo širší téma, česky či anglicky), spustí odpočet 5, 10, 15 nebo 30 minut a výsledek uloží do deníku.

- **Opakování:** uložené téma se vrátí za 3, 14 a 60 dní. Zapomenuté začíná znovu.
- **Co mě zaskočilo:** fronta vlastních témat, generují se přednostně.
- **Výzva odkazem:** téma, čas i vysvětlení jsou v odkazu za `#`, na server se neposílají.
- **Mapa přehledu:** počty témat podle oblastí a losování z těch nejslabších.
- **Záloha:** export a import deníku do JSON, záznamy se slučují.

Data jsou v `localStorage` prohlížeče. Témata jsou v `public/topics.js`, stačí je připsat na příslušný řádek.

```sh
npm start      # http://localhost:4173
npm test
npm run zip    # rozhled-amplify.zip pro nasazení bez Gitu
```

## Nasazení na AWS Amplify

Běží na Amplify Hosting. Build je v `amplify.yml`, hlavičky v `customHttp.yml`, publikuje se složka `public`.

- **Z Gitu:** push do `master` spustí nasazení.
- **Bez Gitu:** `npm run zip` a v konzoli nahrát `rozhled-amplify.zip`.

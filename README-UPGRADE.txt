ADL — unapređenje sajta i asistenta

Postavite sadržaj ovog direktorijuma u postojeći GitHub Pages repozitorijum (main). CNAME i postojeći workflow su zadržani. Git istorija nije uključena. Ne brišite .git iz svog lokalnog repozitorijuma.

DTC baza: data/dtc-database.json (originalni podaci, engleski opisi, 9415 opštih i 9390 proizvođačkih zapisa). Chatbot učitava bazu na zahtev. Nije potreban API ključ. Za lokalni pregled koristite HTTP server, npr. python -m http.server 8000; file:// ne podržava pouzdano fetch.

Izmene: js/chatbot.js, css/chatbot.css, css/site-refresh.css, js/language-switch.js, js/working-hours.js, HTML stranice koje koriste zajednički CSS. Kontekst vozila ostaje u tekućem razgovoru, bez trajnog čuvanja. Cene iz data/cenovnik.json koriste se za direktne upite o cenama; statični tekstovi imaju postojeće početne cene. DTC kod nije dijagnoza.

Provera: node --check za JavaScript; programske provere DTC pretrage, konteksta namere, ćirilice, cene. Pregled u Chromium-u nije bio moguć zbog blokade navigacije u okruženju. Nije izvršen deployment.

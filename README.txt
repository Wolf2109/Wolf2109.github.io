AUTO DIJAGNOSTIKA LAZAREVIĆ – MOTORSPORT REDIZAJN (novembar 2026)

Sajt je običan HTML/CSS/JS, bez build koraka. Otpremite ceo folder na hosting kao i ranije.

STRUKTURA
  index.html, usluge.html, cenovnik.html, tuning.html, galerija.html, o-nama.html, kontakt.html
  css/style.css          osnovni raspored i komponente
  css/motorsport.css     novi vizuelni sistem i responsive pravila
  css/chatbot.css        stilovi chatbota
  js/motorsport.js       animacije, indikatori skrolovanja, aktivna navigacija i brojači
  js/                    menu, gallery, working-hours, working-items, kontaktForma, language-switch
  slike/                 originalne fotografije + slike/mini/ (male verzije za brzo učitavanje)

KAKO DODATI NOVU SLIKU U GALERIJU
  1. Ubacite sliku u slike/ (npr. slika56.webp). Preporuka: napravite i malu verziju (širina ~560 px) u slike/mini/slika56.webp.
  2. U galerija.html na KRAJ liste (poslednji <figure>) kopirajte postojeći blok i izmenite ga:
     <figure class="shot" data-category="ecu"> ... </figure>
     data-category je "ecu" ili "dijagnostika". Najnovija slika se prikazuje prva.
  3. Traka "Poslednji radovi" na početnoj strani sama čita poslednjih 10 stavki iz galerija.html.
  (Ako mini verzija ne postoji, sajt automatski koristi veliku sliku.)

CENE
  Cene su na dva mesta: cenovnik.html i spisak "Šta radimo" u index.html.

ENGLESKI PREVOD
  Prevodi su u js/language-switch.js (objekat "tr": srpski tekst -> engleski). Kad menjate tekst na sajtu,
  promenite i ključ u tom objektu, inače se taj tekst neće prevesti. Naslov i opis strane imaju data-en atribut.

FONTOVI
  Barlow Condensed i Public Sans se učitavaju sa Google Fonts (kao i ranije Poppins/Rajdhani).

INSTALACIJA / PROVERA
  1. Napravite rezervnu kopiju trenutnog repozitorijuma.
  2. Raspakujte ZIP i kopirajte njegov sadržaj u glavni direktorijum GitHub Pages repozitorijuma.
  3. Objavite izmenjene fajlove kao i ranije. CNAME i SEO meta podaci ostaju sačuvani.
  4. Za lokalni pregled preporuka: python -m http.server 8000, zatim otvorite http://localhost:8000.
  5. Kontakt forma koristi postojeći EmailJS, konfigurator postojeći STGFiles embed; proverite ih na hostingu.

NAPOMENA
  Broj objavljenih radova na početnoj automatski se računa iz galerija.html.
  Ako učitavanje galerije ne uspe, prikazuje se rezervna vrednost 55.
  Fotografije su optimizovane; cene, telefonski brojevi i nalog kontakt forme nisu menjani.
  Pri ažuriranju postojećeg repozitorijuma uklonite i zastarele fajlove koji više nisu u ZIP-u.
  Lokalni linkovi i JS/CSS sintaksa su provereni; testiranje u stvarnom pregledaču i spoljnih servisa ostaje za hosting.

  404.html ima ugrađen CSS i logo; postavite ga u koren izvora GitHub Pages.

GALERIJA PORTFOLIO: Redosled (najnoviji prvo) i pregled sa minijaturama automatski se izvode iz figure.shot u galerija.html. Novi rad dodati na kraj HTML galerije kao i ranije. Originalne fotografije koriste JPG, a minijature isključivo WebP. PNG logotipi i ikone ostaju nepromenjeni. Ne grupisati vozila bez potvrde da se radi o istom vozilu.

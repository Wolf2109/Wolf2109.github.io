GALERIJA – ALBUMI RADOVA

Jedan figure.shot predstavlja jedan rad (jedno vozilo/intervenciju).
Naslovna fotografija je prva slika u dugmetu. Dodatne fotografije se
navode unutar template.album-photos, pre figcaption. Ne prave se novi
figure blokovi za dodatne fotografije istog rada.

Primer (putanje su ilustrativne):
<figure class="shot" data-category="ecu" id="slika56">
  <button type="button" aria-label="Pogledaj rad">
    <img src="slike/mini/slika56.webp" data-full="slike/slika56.jpg" alt="Vozilo – naslovna fotografija" loading="lazy" width="560" height="746"/>
  </button>
  <template class="album-photos">
    <img src="slike/mini/slika57.webp" data-full="slike/slika57.jpg" alt="ECU modul" data-caption="ECU modul" data-caption-en="ECU module"/>
    <img src="slike/mini/slika58.webp" data-full="slike/slika58.jpg" alt="Dijagnostika"/>
  </template>
  <figcaption><b>Naziv vozila</b><span>Naziv usluge</span></figcaption>
</figure>

Dodavanje fotografija postojećem radu: pronađite odgovarajući figure,
dodajte template ako ga nema ili dopunite postojeći template. Kopirajte
fotografije u slike/ i po mogućnosti minijature u slike/mini/.
Ako minijatura ne postoji, koristi se originalna fotografija.
Svaki rad ima jedinstveni id. Novi rad se dodaje na kraj liste.
Početna strana broji radove, a ne fotografije, i otvara konkretan album.

Postojećih 55 radova ostavljeno je odvojeno: nema potvrđenih grupa slika.
Nema administrativnog panela; galerija je statički HTML/CSS/JS.
Lokalni pregled: python -m http.server 8000, zatim localhost:8000/galerija.html.

Navigacija između radova: dugmad Prethodni rad / Sledeći rad u otvorenom albumu, ili Shift + strelica levo/desno. Navigacija prati aktivnu pretragu i filter, uključujući radove koji još nisu prikazani na mreži. Obične strelice menjaju fotografije unutar rada.

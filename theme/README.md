# AstroLabe — WordPress tema

Tema prezentacionog sajta `astrolabepractice.com`, napravljena iz odobrenog prototipa (`prototype/` u ovom repou). Logo A (Rete), tokeni boja i fontovi isti kao u aplikaciji, noćna i dnevna tema.

Ovaj README je u `theme/`, a ne u `theme/astrolabe/`: sve u fascikli teme ide na sajt i može se otvoriti sa adrese, a na sajtu nema srpskog (od 4. 12. 2026). Putanje ispod su u odnosu na `theme/astrolabe/`.

Klasična PHP tema, bez build koraka. Zahtevi: WordPress 6.5+ (provereno na 7.1.3), PHP 8.1+, **Advanced Custom Fields (free) 6.1+** (provereno na 6.8.10).

Repo: https://github.com/dakakiki/astrolabe-website (`theme/astrolabe`). Lokalni WordPress (`C:\wamp64\www\astrolabe.online.website__10.2026`, http://dev.lcl.astrolabe.website) ima `wp-content\themes\astrolabe` kao **pravu fasciklu** sa istim fajlovima (od 4. 12. 2026; ranije junction, koji All-in-One WP Migration preskače). Sajt radi iz te kopije i ACF u nju upisuje `acf-json/`; u repo se prenosi skriptom `tools/sync-theme.ps1 -From wp` (obrnuto `-From repo`), vidi `README.md` u korenu repoa. `Update URI: false` u `style.css` sprečava WordPress da je „ažurira“ temom istog imena sa wordpress.org.

## ACF: sve je u `acf-json/`

| Fajl | Šta je |
|---|---|
| `group_astro_front.json` | **Front page sections** — tabovi sa tekstovima sekcija na početnoj stranici |
| `group_astro_feature.json`, `group_astro_trust.json`, `group_astro_plan.json` | Polja stavki: ikonica i tekst; za paket oznaka, cena, period, godišnja cena, istaknut, Freemius plan ID |
| `post_type_astro_feature.json`, `_trust`, `_plan`, `_faq` | **ACF tipovi sadržaja** Features, Privacy points, Plans, Questions (u meniju *Site content*) |

- Sve se vidi u **ACF → Field Groups** i **ACF → Post Types** i tamo se menja; ACF izmene upisuje nazad u `acf-json/` teme u WordPress-u (`inc/acf.php` postavlja putanje), pa `tools/sync-theme.ps1 -From wp` i commit.
- Na drugoj instalaciji (npr. Hetzner): ACF pokaže *Sync available* — klik na Sync i polja/tipovi su u bazi.
- Placeholder-i polja na početnoj su podrazumevani tekstovi iz `inc/defaults.php` (dodaju se pri prikazu forme).

## Postavljanje na novoj instalaciji

1. Folder `astrolabe` u `wp-content/themes/`, aktiviraj temu; instaliraj i aktiviraj ACF.
2. **ACF → Field Groups / Post Types → Sync available → Sync.**
3. Stranica „Home“ kao početna: Settings → Reading → *A static page*.
4. **Site content → Create editable copies of the defaults** — funkcije, tačke privatnosti, paketi i pitanja postaju stavke koje se menjaju i ređaju (polje *Order*).
5. **Appearance → Customize → AstroLabe:** adresa aplikacije (na nju vode „Sign in“ i „Start free trial“ → `/register`, a pravne strane čitaju njen API), kontakt mejl, ime u futeru (podrazumevano „AstroLabe Practice“), napomena u futeru, Freemius product ID (podrazumevano 47233).
6. **Settings → Permalinks → Save** (ili `wp rewrite flush`) ako `/legal/terms/` daje 404 — tema pravi to pravilo i sama pri uključivanju.
7. **Settings → General:** Site Title **„AstroLabe Practice“**, Tagline **„Practice management for professional astrologers“** (idu u naslov kartice; lokalno podešeno 2. 12. 2026). Settings → Privacy se ne koristi: Privacy Policy je strana `/legal/privacy/`.

Lokalno je ovo već urađeno (9. 10. 2026): sync, „Home“ (ID 87) kao početna, 24 stavke.

Bez ACF-a sajt se i dalje prikazuje ceo, sa podrazumevanim tekstovima.

## Kako je sadržaj organizovan

| Šta | Gde se menja |
|---|---|
| Tekstovi sekcija (naslovi, uvodi, dugmad, napomene) | Početna stranica → ACF tabovi ispod editora. Prazno polje = podrazumevani tekst. `<em>…</em>` daje plavi kurziv u naslovu. |
| Funkcije, tačke privatnosti, paketi, pitanja | **Site content** → liste (ACF free nema Repeater, pa je svaka stavka zaseban post) |
| Ilustracije: makETa profila, točak karte, vremenska linija, „sedam mesta“, činjenice o kartama | U kodu: `inc/defaults.php` i `assets/js/site.js` (ilustracija proizvoda, menja se uz aplikaciju) |
| Meniji | Appearance → Menus: *Header* i *Footer — legal* (opciono) |
| Obične stranice | Pages, šablon `page.php` sa tipografijom sajta |

## Free trial (umesto prijave za betu, 13. 11. 2026)

- Zatvorene bete nema: sva dugmad („Start your free trial“ u hero-u, ceni, sekciji *Free trial* i na kraju, „Start free trial“ u zaglavlju i futeru) vode na registraciju u aplikaciji — `astrolabe_signup_url()` = adresa aplikacije + `/register`.
- Sekcija `#trial` (`template-parts/front/trial.php`, ACF tab *Free trial*) objašnjava trial: 14 dana bez kartice, do 5 klijenata, do 30 proračuna dnevno, snimak karte uz paket, portal uz Professional; posle triala praksa samo za čitanje. **Tekst mora ostati u skladu sa pravilima u aplikaciji** (spec 07, „Trial“).
- Forma za prijavu, tip sadržaja *Beta requests* (`inc/beta-requests.php`) i podešavanje „Beta requests go to“ su uklonjeni; sajt više ne prikuplja lične podatke.

## Paketi i kupovina na sajtu (B3, 2. 12. 2026)

- Na sajtu su dva paketa, **Solo** i **Professional** (spec 07 aplikacije, „Raspored funkcija po paketima“). **Studio** je nacrt (draft) dok se ne naprave timovi; u `inc/defaults.php` ima `'draft' => true`, pa ga „Create editable copies“ pravi kao nacrt i ne prikazuje se ni iz podrazumevanih vrednosti.
- Glavni put je i dalje trial („Start your free trial“ u baneru iznad paketa). Paket sa poljem **Freemius plan ID** (Solo 83182, Professional 83183) dobija i sporedno dugme „Buy {paket}“ koje u istoj kartici otvara Freemius-ov hostovani checkout: `https://checkout.freemius.com/product/{product}/plan/{plan}/?billing_cycle=monthly&currency=eur` (`astrolabe_checkout_url()`; mesečno/godišnje se bira u checkout-u). Bez JS-a i bez ključeva — na sajt nikad ne ide nijedan Freemius ključ ni sandbox token.
- Posle plaćanja Freemius vodi kupca na `https://app.astrolabepractice.com/billing/claim`, gde se prijavi ili registruje i paket se veže za praksu (preusmeravanje je upisano u Freemius-u 2. 12. 2026; radi kada je aplikacija na serveru).
- Cene su bez PDV-a: napomena ispod paketa kaže „+ VAT where applicable“, automatsku obnovu i otkazivanje do kraja plaćenog perioda. Povraćaj novca se ne pominje.

## Pravne strane (2. 12. 2026)

- **`/legal/terms/`, `/legal/dpa/`, `/legal/privacy/`** (`inc/legal.php` + šablon `legal.php`) prikazuju Terms of Service, Data Processing Agreement i Privacy Policy **iz API-ja aplikacije** (`<adresa aplikacije>/api/v1/legal/{dokument}`). Tekst se ne čuva u WordPress-u i ne menja se ovde: izvor je u repou aplikacije (`resources/legal/`), jer aplikacija beleži koji je tekst astrolog prihvatio pri registraciji.
- Strana pokazuje naslov, „Last updated …“ (datum poslednje izmene), sadržaj, tekst i linkove na druga dva dokumenta. Verzija nema: izmena se pravi u repou aplikacije (`resources/legal/<dokument>.md`) sa novim datumom, bez obaveštenja korisnicima (odluka 2. 12. 2026).
- Keš: 10 minuta (transient); poslednja dobra kopija ostaje u opciji, pa strana radi i kada aplikacija ne odgovara. Dokument koji nikad nije stigao daje 503.
- Kanonsko preusmerenje je naše (`redirect_canonical` u `inc/legal.php`): `www` → apex i `/legal/terms` → `/legal/terms/` (301, upit ostaje); WordPress-ovo pogađanje adrese je isključeno, jer za ove strane nema posta.
- Aplikacija sve svoje linkove na ove dokumente vodi ovde (`SITE_URL`), a njena stara adresa `/legal/{dokument}` preusmerava ovde. Freemius prodavnica ima isti link na Terms.
- Footer → „Legal“ (bez menija *Footer — legal*) vodi na ove strane.
- Privacy Policy pokriva i sajt: bez kolačića i analitike, server logovi (i fontovi sa Bunny Fonts — od 10. 12. 2026 su u temi, tekst čeka ispravku; vidi „Logo i fontovi“). Sajt ne učitava ništa sa tuđih adresa — WordPress emoji skripta (s.w.org) je isključena u `inc/setup.php`, a fontovi i GSAP su u temi. Ako se doda analitika ili nešto spoljno, mora nova verzija Privacy Policy u aplikaciji.

## SEO: Yoast SEO (4. 12. 2026)

- Meta podatke unosi **Yoast SEO** (besplatan): naslovi i opisi, slika za deljenje, organizacija, sitemap. Tema ne piše svoje meta tagove (ranije ručno upisan opis u `inc/setup.php` je uklonjen, uz OK korisnika).
- Na produkciji je Yoast podešen u wp-adminu (korisnik, 4. 12. 2026: „na produkciji“). Sledeći pun AIOWM uvoz sa lokala bi ta podešavanja zamenio lokalnim, zato se pre uvoza sve isto podesi lokalno, ili se tema prenosi zipom.
- `inc/seo.php` (samo Yoast filteri, bez Yoast-a ništa ne radi):
  - pravne strane su rute teme bez posta, pa ih Yoast vidi kao „fallback“ (naslov samo ime sajta, bez kanonskog linka). Tema im daje naslov `<dokument> %%sep%% %%sitename%%`, opis iz prvog pasusa dokumenta, kanonski link i `og:url`, WebPage u schema grafu (sa `dateModified`) i mesto u `page-sitemap.xml`;
  - bez Yoast-ovog komentara „optimized with Yoast SEO vX“ i bez SearchAction-a u schemi (sajt nema pretragu).
- Pravne strane se indeksiraju i idu u sitemap (korisnik, 4. 12. 2026). Kanonski link Yoast ispisuje tek kada sajt nije `noindex` („Discourage search engines“ isključeno pri puštanju).
- Slika za deljenje: `prototype/social/` (izvor i PNG); organizacija: „AstroLabe Practice“ sa znakom `assets/logo/astrolabe-icon-512.png`; društvenih profila još nema.

## Analitika (bez banera za kolačiće)

Preporuka: **Koko Analytics** u režimu **bez kolačića** — podaci ostaju u bazi sajta. Alternativa: Plausible (plaćen, EU). Ako se ikad doda analitika sa kolačićima, promeni napomenu „No tracking“ u Customizer-u i dopuni Privacy Policy (tačka 4, u repou aplikacije).

## Logo i fontovi

- `node prototype/tools/logos.mjs` (iz korena repoa) ponovo pravi sve logo fajlove i upisuje ih u `assets/logo/` ove teme: znak (`mark-a-sprite.svg`, `astrolabe-a-*.svg`), wordmark i horizontalni lockup u krivama (`astrolabe-wordmark-*`, `astrolabe-lockup-*`, Newsreader Medium), `favicon.svg`. PNG/ICO (`favicon.ico`, `apple-touch-icon.png`, `astrolabe-icon-192/512.png`) su izvezeni iz istih SVG-ova. Ne menjaj SVG ručno.
- Isti znak i ikonice koristi aplikacija (`BrandMark.vue`, `public/favicon.*`).
- **Fontovi su u temi** (od 10. 12. 2026, ranije Bunny Fonts): `assets/fonts/` — Newsreader, Inter Tight i IBM Plex Mono preuzeti sa Google Fonts (SIL OFL 1.1, licence `OFL-*.txt` uz fajlove), podskupovi latin i latin-ext kao woff2, `fonts.css` sa istim `unicode-range` kao Google. Newsreader i Inter Tight su varijabilni (jedan fajl po stilu pokriva sve debljine), IBM Plex Mono je po debljini (400, 500). `inc/setup.php` ih učitava i preload-uje fajlove za prvi ekran; isti `fonts.css` koristi i editor stranica i prototip. Ponovno preuzimanje: CSS sa `https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Newsreader:ital,wght@0,400;0,500;1,400;1,500&family=IBM+Plex+Mono:wght@400;500&display=swap` (sa modernim User-Agent-om), pa fajlovi latin i latin-ext iz njega.
- Sajt tako ne šalje nijedan zahtev na tuđe adrese. **Privacy Policy (tačke 4 i 5, u repou aplikacije) i dalje pominje Bunny Fonts** — treba je ažurirati kada ova tema ode na produkciju.

## Animacije (GSAP, 10. 12. 2026)

- **GSAP 3.15.1** (besplatan, „no charge“ licenca, https://gsap.com/standard-license — zabranjeno je samo praviti alat koji se takmiči sa Webflow-om) u `assets/vendor/gsap/`: jezgro, ScrollTrigger, DrawSVGPlugin, SplitText (~130 KB). Preuzeto sa npm-a (`npm pack gsap@3.15.1`); licencna zaglavlja su u fajlovima. Nova verzija: isti postupak, četiri fajla, pa `ASTROLABE_GSAP` u `inc/setup.php`.
- Učitava se **samo na početnoj strani** (`is_front_page()`), zajedno sa `assets/js/motion.js`. Pravne i ostale strane ostaju bez njega.
- `assets/js/site.js` crta točkove karte u imenovanim grupama (znaci, kuće, uglovi, aspekti, planete, tranziti) i objavljuje ih na `window.astrolabeCharts`; bez `motion.js` karta je odmah gotova.
- `motion.js` je samo ukras nad stranom koja je potpuna i bez njega:
  - **pozadina (`.page-bg`, header.php, samo naslovna):** sloj fiksiran za prozor, iza cele strane, pa sadržaj skroluje preko njega: veliki točak (grafika koja je ranije bila u hero sekciji) i zvezde koje trepere (zvezde samo noću). Točak je centriran oko 104 px levo od sredine prozora i podignut pod header tako da se ispod headera vidi oko 60% spoljnog prstena (na telefonu centriran, 640 px); postavljen je bez CSS transform-a, da bi GSAP mogao da ga okreće oko centra. Zvezde padalice nema, a završna sekcija više nema svoj točak (korisnik, 10. 12. 2026);
  - **hero:** zaglavlje, naslov reč po reč (SplitText), makETa profila, točak se sam iscrtava (zodijak, kuće, ose, planete putuju zodijakom do svojih stepeni, aspekti); pozadinski točak se iscrta jednom, pa se sporo okreće;
  - **karte (#charts):** točak se iscrta kad dođe na ekran; na širokom ekranu (≥ 1081 px, dve kolone) zatim u petlji pokazuje četiri činjenice pored sebe, dok je sekcija na ekranu: tropski → siderički (Lahiri 23°44′, znaci se okrenu ispod planeta, stepeni se preračunaju) i nazad; Placidus → Whole Sign → Equal → Placidus; bez vremena rođenja (kuće i ose se povuku, Mesec kao luk dana 29° Gemini – 12° Cancer, bez Mesečevih aspekata, kao u aplikaciji); Bristol sa letnjim računanjem vremena tog dana i Tromsø (Porphyry). Ništa se ne kači za skrol (korisnik: kačenje je ostavljalo prazan prostor ispod); mišem na činjenicu ili točak petlja zastane. Krug traje oko 16 s (prelazi kratki, korisnik: sporo je bilo); aktivnu činjenicu pokazuje samo zvezdica ispred nje (upali se, okrene i poraste, ostale se priguše), tekst se ne gasi;
  - mišem preko planete: njeni aspekti i partneri ostaju, ostalo se povuče, a natpis kaže npr. „Saturn 5°06′ Aquarius · House 4“;
  - ostale sekcije: alati u „sedam mesta“ doleću, lebde i imaju diskretan sjaj koji diše, isprekidane linije teku ka znaku; tabela funkcija se puni ćeliju po ćeliju (svetlo prati miš); vremenska linija ulazi redom od prve do poslednje stavke uz liniju koja raste, „Today“ pulsira; paketi se dižu, cene se odbroje, svetlo pređe preko istaknutog paketa; trial kartica i koraci ulaze; FAQ se glatko otvara i zatvara (`<details>` ostaje izvorni);
  - poštuje „Reduce motion“ (tada nema animacija), radi i bez miša; animacije van ekrana su pauzirane.
- **Ne kačiti (pin) sekcije:** ScrollTrigger pin dodaje visinu strani, pa okidači sekcija ispod njega, napravljeni pre pina, okidaju prerano (zato trial, cene i FAQ isprva „nisu imali animacije“).
- Eyebrow natpisi su bez crtica levo i desno (korisnik, 10. 12. 2026).
- Dugmad ne prate kursor: „magnetni“ efekat na plavim dugmadima je uklonjen (korisnik, 10. 12. 2026: „potpuno pogrešno“). Od efekata za miš ostali su nagib makete u hero-u, svetlo preko tabele funkcija i isticanje planete na točku.
- Tabovi u maketi profila (hero) se tamo gde ne staju (telefon) prevlače sa strane na stranu (`overflow-x`, bez trake za skrol); `site.js` dodaje `more-left` / `more-right`, pa se ivica meko gasi tamo gde ima još tabova, umesto da reč bude presečena (korisnik, 10. 12. 2026).
- Glava strane (samo početna) dodaje `.js-motion`, koji sakriva hero dok ulaz ne počne; ako `motion.js` ne krene za 4 s, klasa se sama skida. `#content` ima `overflow-x: clip`, da elementi koji ulaze sa strane ne prave bočno skrolovanje na telefonu.

## Fajlovi

```
style.css              zaglavlje teme
functions.php          učitava inc/*
acf-json/              ACF grupe polja i tipovi sadržaja (Local JSON)
inc/defaults.php       podrazumevani tekstovi (iz prototipa, trial od 13. 11. 2026)
inc/template-tags.php  pomoćne funkcije za šablone
inc/setup.php          podrške teme, stilovi i skripte, ikonice, Customizer, meniji
inc/content.php        meni „Site content“ i kopiranje podrazumevanih stavki
inc/acf.php            putanje za acf-json, placeholder-i
inc/legal.php          /legal/terms|dpa|privacy/ iz API-ja aplikacije (rewrite, keš, naslov, kanonsko preusmerenje)
inc/seo.php            Yoast SEO: pravne strane (naslov, opis, kanonski link, schema, sitemap), bez debug komentara
front-page.php         početna: template-parts/front/*.php redom
legal.php              šablon pravne strane
page.php, index.php, 404.php
template-parts/sprites.php   znak i ikonice (inline SVG)
assets/css/site.css    stilovi (tokeni iz aplikacije) + WordPress deo na kraju
assets/css/editor.css  izgled teksta u editoru stranica
assets/js/site.js      tema noć/dan, meni, točak karte (grupe za animaciju, window.astrolabeCharts)
assets/js/motion.js    animacije početne strane (GSAP)
assets/vendor/gsap/    GSAP 3.15.1: jezgro, ScrollTrigger, DrawSVGPlugin, SplitText
assets/fonts/          Newsreader, Inter Tight, IBM Plex Mono (woff2, OFL) i fonts.css
theme.json             paleta i fontovi u editoru (bez proizvoljnih boja)
```

# Stav vývoja VELMORY — Katakomby · 29. 12. 2026

## Záväzné smerovanie
- Jediné aktuálne herné prostredie: katakomby.
- Nová hra začína v hlavnej podzemnej komnate.
- Zachovať existujúce katakomby, Maru, Adama a mechaniky katakomb.
- Zachovať spoločné technické systémy používané katakombovým runtime.
- Starú kampaň, staré prostredia a staré quest/progression systémy odstrániť po kontrole závislostí.

## Hlavné menu — nová implementácia
- Oprava fyziky katakomb: `world.finish()` už neničí statické Jolt terénne telesá po ich vytvorení; tým sa zachovajú kolízie podláh v hlavnej kryptovej miestnosti aj vo vstupnej časti. Telesá zostávajú vlastnené fyzikálnym svetom a uvoľňujú sa pri jeho dispose.
- Oprava regression harnessu: odstránená druhá deklarácia `FirstSliceProgress`, ktorá zastavovala parsovanie `tests/run.mjs` ešte pred spustením testov.
- Nový CI run pre tieto opravy beží; výsledky browser spawn testu a unit testov ešte čakajú.

- Ďalšie vizuálne zlepšenie: jemný pohyb kamery, pulzovanie svetiel, 34 pomaly stúpajúcich prachových častíc a filmový nástup titulku/menu s rešpektovaním `prefers-reduced-motion`.
- Cache-bust verzie menu a herného modulu zvýšené, aby sa nové zmeny nestratili za starou cache.\n- `index.html` teraz vstupuje cez `temple.html?menu=1`; herný runtime zobrazuje Maru v katakombovej scéne ako živé 3D pozadie.\n- Nové menu má samostatné HTML/CSS/JS, podmenu Uložené pozície, Nastavenia a Kredity, responzívne rozloženie a klávesu Escape na návrat.\n- Nastavenia citlivosti kamery, kvality a otrasov sa ukladajú do lokálneho nastavenia; zvolená kvalita sa posiela do runtime.\n- Dve pozície majú oddelený checkpoint kľúč. „Nová hra“ vymaže checkpoint zvolenej pozície; „Pokračovať“ zachová jej stav.\n- Toto je prvá funkčná kostra menu; vizuálna QA v prehliadači a reálne zvukové/prechodové efekty ešte nie sú potvrdené.\n\n## Aktuálne zmeny v runtime
- `index.html` vstupuje do nového menu cez `temple.html?menu=1`.
- `temple.html` už nemá prepínače Prales/Vodopád/Klenba/Brána/Katakomby/Sova ani starú prezentačnú navigáciu.
- `src/temple/main.js` už spúšťa iba herný runtime a nenačítava starú trasu, lesnú vegetáciu, tiesňavu, vodopád ani riečnu hmlu.
- Odpojené moduly odstránené: `journey.js`, `ravine.js`, `grove.js`, `spring.js`, `haze.js`, `rosettes.js`.
- Spawn novej hry a checkpointu nastavený na z=-18 v hlavnej katakombovej komnate; komnata zostáva viditeľná aj pred otvorením brány.
- `tests/temple-browser.cjs` nahradený smoke testom katakombového runtime a kontroly štartovacej pozície.
- GitHub Actions browser matrix zúžená na aktuálnu katakombovú browser suite.

## Dokumentácia
Aktualizované aktívne dokumenty: README, GDD, WORLD, CHAPTERS, CHAPTER-01, CHAPTER-01-REDESIGN, IMPLEMENTATION-PLAN, ROADMAP, STORY, ARCHITECTURE, ART-DIRECTION, ASSET-CATALOG, CHAPTER-01-ASSET-CATALOG, COMBAT, COOP-DESIGN, PROGRESSION, PUZZLES, TESTING, DIALOGUES, MECHANICS-MATRIX, STABILIZATION-BACKLOG, GAMEPLAY-RESEARCH, AGENTS a GEMINI.
Dátované audity a staré baseline záznamy sú označené ako historické, nie ako aktívny plán.

## Otvorené úlohy
1. Overiť v prehliadači, že spawn z=-18 má platnú podlahu, správnu kameru a prístup k pečati.
2. Overiť celý priechod od štartu po Oko sovy.
3. Overiť Mara aj Adam, checkpoint, pauzu a opakovanie.
4. Overiť mobilné ovládanie na Androide v landscape režime.
5. Preveriť a oddeliť zvyšné staré runtime moduly, testy, save a network závislosti.
6. Dokončiť kontrolu všetkých Markdown súborov a starých odkazov.
7. Spustiť regresné testy a overiť Pages deployment.

## Stav overenia
Kód a dokumentačné zmeny sú commitnuté v GitHub. Browser smoke test a automatická regresia pre najnovší commit sú v čase zápisu čakajúce na GitHub Actions. Android test nie je vykonaný. Neoznačovať spawn ani celú hrateľnú sekvenciu za overenú, kým testy neprebehnú.

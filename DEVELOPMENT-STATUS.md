# Stav vývoja VELMORY — 29. 12. 2026

## Vodopád a katakomby

Hra má jeden súvislý vstup do katakomb. Z brehu pri vodopáde vedie cesta cez brod a popod skalný oblúk ku schodom Brány zatmenia. Vstupná oblasť patrí ku chrámu. Staré regióny a úlohy expedície zostávajú mimo tejto trasy.

- `index.html` otvorí živé menu `temple.html?menu=1`. Mara v menu stojí pri schodoch nezávisle od polohy novej hry.
- Nová hra začína na suchom brehu pri x = −0,65 a z = 41,5. Výšku určuje lúč Jolt. Hráč má pred sebou vodopád, oblúk a cestu ku schodom. Pôvodný podstavec uprostred brodu je rozdelený na dva okraje.
- Model brehu a hĺbka vody vychádzajú zo spoločnej funkcie `bed`. Zadný útes siaha pod hladinu. Viditeľná geometria tvorí aj kolíziu. UV súradnice skál vychádzajú z orientácie jednotlivých plôch.
- Päť prúdov vodopádu tvorí jednu dávku geometrie. Animovaná textúra má samostatné kanály pre prúdenie, vlákna vody a bubliny. Dopad dopĺňajú kvapky, hmla a pena.
- Po otvorení brány sa pri prvom uzemnení za z = −5 uloží poloha podľa postavy a pozície. Návrat z pauzy využíva rovnaké súradnice ako obnovenie po načítaní. Parameter novej hry sa po použití odstráni z adresy.

## Overovanie

- `npm run build` kontroluje syntax. `node tests/run.mjs` obsahuje aj staršie regresné testy.
- `tests/temple-browser.cjs` v CI kontroluje WebGL, podlahu, štart, zmenu orientácie a dotykový prechod k pečati v oboch kvalitách.
- `tests/temple-play-browser.cjs` samostatne preveruje oboch hrdinov, skok, drep, otvorenie brány, zlyhanie, checkpoint, vlny, Oko sovy a opakovanie. Používa deterministický čas.
- Lokálne overenie prebehlo v Chromium so softvérovým WebGL. Výkon a ovládanie na fyzickom Androide zostávajú neoverené.

## Otvorené úlohy

- Overiť prepojenie pomenovaných deformácií dýchania Mary a zosúladiť starší test menu s aktuálnym rozhraním.
- Dokončiť kontrolu zvyšných závislostí starej kampane vrátane úložiska a sieťových modulov. Pri čistení zachovať moduly prístupu ku katakombám.
- Skontrolovať navigáciu medzi pozíciami a prepínaním postáv v menu.

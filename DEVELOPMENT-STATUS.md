# Stav vývoja VELMORY — 29. 12. 2026

## Vodopád a katakomby

Hra má jeden súvislý vstup do katakomb. Z brehu pri vodopáde vedie cesta cez brod a popod skalný oblúk ku schodom Brány zatmenia. Vstupná oblasť patrí ku chrámu. Staré regióny a úlohy expedície zostávajú mimo tejto trasy.

- `index.html` otvorí živé menu `temple.html?menu=1`. Postava v menu stojí pri schodoch nezávisle od polohy novej hry.
- Nová hra začína na suchom brehu pri x = −0,65 a z = 41,5. Výšku určuje lúč Jolt. Hráč má pred sebou vodopád, oblúk a cestu ku schodom. Pôvodný podstavec uprostred brodu je rozdelený na dva okraje.
- Model brehu a hĺbka vody vychádzajú zo spoločnej funkcie `bed`. Zadný útes siaha pod hladinu. Viditeľná geometria tvorí aj kolíziu. UV súradnice skál vychádzajú z orientácie jednotlivých plôch.
- Päť prúdov vodopádu tvorí jednu dávku geometrie. Animovaná textúra má samostatné kanály pre prúdenie, vlákna vody a bubliny. Dopad dopĺňajú kvapky, hmla a pena.
- Po otvorení brány sa pri prvom uzemnení za z = −5 uloží poloha podľa postavy a pozície. Návrat z pauzy využíva rovnaké súradnice ako obnovenie po načítaní. Parameter novej hry sa po použití odstráni z adresy.

## Hlavné menu a Sieň lúčov

- Commit `2e39bbb` pridal živé grafické profily Úsporná, Stredná, Vysoká, Ultra a Extrémna, nastavenia v pauze, výber postavy a pozície, potvrdenie prepisu a prepojenie dýchania Mary. Jas, mierka renderovania, tiene a odrazy reagujú okamžite. Hustota prostredia a vyhladzovanie sa menia pri ďalšom spustení scény.
- Oko sovy otvorí uzáver v Jolt. Hráč po schodoch prejde do Siene lúčov. Otočením dvoch zrkadiel a vložením Oka do kruhu rozsvieti sieň. Po obnovení sa načítajú aj uhly zrkadiel.
- Najbližší navrhovaný blok A je odtok na západe siene a obchôdzka novej nádrže. Rozsah, bezpečné návraty a skúšky určuje [implementačný plán](IMPLEMENTATION-PLAN.md).

## Overovanie

- `npm run build` kontroluje syntax. `node tests/run.mjs` obsahuje aj staršie regresné testy.
- `tests/temple-browser.cjs` v CI kontroluje WebGL, podlahu, štart, zmenu orientácie a dotykový prechod k pečati v úspornom a vysokom profile.
- `tests/temple-play-browser.cjs` samostatne preveruje oboch hrdinov, skok, drep, otvorenie brány, zlyhanie, checkpoint, vlny, Oko sovy, zrkadlá a obnovu rozsvietenej siene. Používa deterministický čas.
- Lokálne overenie prebehlo v Chromium so softvérovým WebGL. Výkon a ovládanie na fyzickom Androide zostávajú neoverené.

## Otvorené úlohy

- Dokončiť kontrolu zvyšných závislostí starej kampane vrátane úložiska a sieťových modulov. Pri čistení zachovať moduly prístupu ku katakombám.
- Preveriť dlhší chod a zmenu kvality na fyzickom Androide. Výkon extrémneho profilu na konkrétnom telefóne zostáva neznámy.

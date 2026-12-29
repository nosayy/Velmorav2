# Implementačný plán — Katakomby

## Zásada
Všetky nové zmeny musia smerovať k jedinej aktuálnej lokalite: katakombám. Starý plán expedície a jeho bloky sa už nepoužívajú.

## Fáza 1 — hlavný vstup a štart
- Hlavný vstup aplikácie smeruje do katakomb.
- Odstrániť prepínače starých regiónov z používateľského rozhrania.
- Nová hra začína na suchom brehu pri vodopáde. Brod a skalný oblúk tvoria prístup ku katakombám.
- Zachovať výber/načítanie postavy podľa možností aktuálneho runtime.

## Fáza 2 — stabilizácia existujúcej hry
- Overiť spawn, podlahu, kolízie a kameru.
- Overiť Jolt fyziku, pohyb, skok a prikrčenie.
- Overiť bránu, pečať, ručičky, vodu, vlny a Oko sovy.
- Overiť checkpoint, pauzu, opakovanie a uloženie.
- Otestovať dotykové ovládanie na šírku Androidu.

## Fáza 3 — vyčistenie starého projektu
- Vyhľadať importy a závislosti starého runtime.
- Odstrániť starú kampaň, staré oblasti a staré quest/progression systémy, ktoré už katakomby nepoužívajú.
- Zachovať zdieľané systémy používané katakombami.
- Upraviť testy podľa nového rozsahu.
- Aktualizovať všetky dokumenty tak, aby opisovali aktuálny stav.

## Fáza 4 — rozvoj katakomb
Až po stabilizácii možno navrhovať ďalšie miestnosti, hádanky, príbeh a nepriateľov. Každý nový prvok musí byť jasne označený ako návrh, implementácia alebo otestovaná funkcia.

## Overovanie
Po každej koherentnej zmene spustiť dostupné automatické testy. Pred tvrdením o funkčnosti vykonať browser QA a podľa možností reálny Android test. Nasadenie kontrolovať cez GitHub Actions.

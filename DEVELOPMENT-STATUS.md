# Stav vývoja VELMORY — Katakomby · 29. 12. 2026

## Záväzné smerovanie
- Jediné aktuálne herné prostredie: katakomby.
- Štart hry: hlavná miestnosť katakomb.
- Zachovať existujúce katakomby, Maru, Adama a mechaniky katakomb.
- Zachovať zdieľané technické systémy, ktoré katakombový runtime používa.
- Starú kampaň, staré prostredia a staré quest/progression systémy odstrániť po kontrole závislostí.

## Zmeny uložené v Git
- `101371fbd039157126b4954ffbdedbdf1c03ee9b` — hlavný `index.html` presmeruje na `temple.html?hero=mara`.
- `df379a183375153db4c5fe09709ac3b61596666f` — prvý zápis nového smerovania.
- Dokumentácia aktualizovaná v následných commitoch: GDD, WORLD, CHAPTERS, CHAPTER-01, CHAPTER-01-REDESIGN, IMPLEMENTATION-PLAN, ROADMAP, STORY, ARCHITECTURE, ART-DIRECTION, ASSET-CATALOG, COMBAT, COOP-DESIGN, PROGRESSION, PUZZLES, TESTING a README.

## Aktuálny technický stav
Katakombový runtime je v `temple.html` a `src/temple/`. Obsahuje samostatnú scénu, Jolt svet, postavu, kameru, ovládanie a prototyp mechaník Brány zatmenia, pečate, vodných vĺn a Oka sovy. Hlavný vstup je naň presmerovaný.

## Otvorené úlohy
1. Overiť a upraviť spawn tak, aby hra začínala v hlavnej miestnosti katakomb.
2. Odstrániť staré regionálne voľby z katakombového menu/prezentácie.
3. Skontrolovať všetky importy starého bootstrapu a odpojiť nepoužívaný starý runtime.
4. Odstrániť staré systémy kampane/questov/progresie, ktoré katakomby nepoužívajú.
5. Zachovať spoločné systémy a oba existujúce modely postáv.
6. Dokončiť revíziu zostávajúcich Markdown dokumentov.
7. Spustiť regresné testy, skontrolovať GitHub Actions a otestovať Android landscape.

## Stav overenia
Presmerovanie a dokumentačné commity sú uložené v GitHub. Automatické testy, browser QA, Android test a nasadenie najnovších zmien zatiaľ nie sú potvrdené. Neuvádzať ich ako úspešné.

## Pravidlo pre historické dokumenty
Dátované audity a záznamy sa zachovávajú ako história, nie ako aktívny plán. Ich staré odporúčania (napr. rozvoj údolia alebo starej kampane) už nie sú záväzné. Aktívne dokumenty musia odkazovať na tento katakombový smer.

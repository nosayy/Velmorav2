# VELMORA — povinné pokyny pre vývoj

## Záväzné smerovanie vlastníka
Jediným aktuálnym herným prostredím sú **katakomby**. Nová hra začína na suchom brehu pri vodopáde. Brod a skalný oblúk tvoria prístup ku katakombám. Zachovať katakomby, Maru, Adama a existujúce mechaniky katakomb. Starý svet, stará kampaň, staré prostredia a staré quest/progression systémy nie sú súčasťou nového smerovania.

## Zachovať
- Modely, identitu, rigy a animácie Mary a Adama.
- Jolt fyziku, kameru, pohyb, skok, prikrčenie a dotykové ovládanie, pokiaľ ich používa katakombový runtime.
- Katakombovú scénu, Bránu zatmenia, pečať, slnečný/mesačný mechanizmus, vodu, vlny a Oko sovy.
- Zdieľané nastavenia a ukladanie po oddelení od starej kampane.

## Odstrániť po kontrole závislostí
Staré údolie, pôvodný les a rieku mimo prístupu ku katakombám, tábor, pílu, lom, tiesňavu, staré kapitoly, staré úlohy, starú mapu a starú kampaň. Nevymazávať súbory bez kontroly importov, dynamických načítaní, assetov a testov.

## Pravidlá práce
1. Pokračovať samostatne v už schválenom rozsahu; nežiadať opätovné schválenie.
2. Po každej koherentnej zmene vytvoriť commit.
3. Uviesť zmenené súbory, commit, testy a otvorené problémy.
4. Nikdy netvrdiť, že test alebo nasadenie uspelo, ak nebolo overené.
5. Historické audity zachovať ako historické záznamy; nesmú prepisovať aktuálny smer.
6. Všetky aktívne Markdown dokumenty musia opisovať katakombový projekt.
7. Nové miestnosti, príbeh, nepriatelia a mechaniky označovať ako návrhy, kým nie sú implementované a otestované.

## Technika
Pred odstránením modulu vyhľadať všetky importy a závislosti. Zachovať spoločné moduly používané katakombami. Po migrácii upraviť testy, skontrolovať GitHub Actions a otestovať Android landscape.

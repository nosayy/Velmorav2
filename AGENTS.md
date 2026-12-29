# VELMORA V2 — záväzné pokyny pre vývoj

## Identita projektu
VELMORA V2 je príbehové 3D open-world action RPG z pohľadu tretej osoby. Primárna platforma je Android. Hra podporuje sólo hranie a online kooperáciu pre dvoch hráčov. Hlavné hrateľné postavy sú Mara Voss a Adam Kováč.

Existujúci katakombový úsek, modely, rigy, animácie, Jolt fyzika, ovládanie a ďalšie funkčné systémy sú východiskový technický a obsahový základ. Nie sú hranicou celej hry. Staršie dokumenty, ktoré označujú katakomby za jediné a konečné prostredie hry, sú zastarané.

## Zdroj pravdy
- Po dokončení plánovania bude `VELMORA_V2_MASTER_GAME_PLAN.md` jediným zdrojom schválených herných a technických požiadaviek.
- `PROJECT_STATUS.md` bude obsahovať aktuálny stav a presnú ďalšiu úlohu.
- `DECISIONS_LOG.md` bude obsahovať schválené rozhodnutia.
- `TEST_RESULTS.md` bude obsahovať iba skutočne vykonané testy a ich výsledky.
- Kým master plán nebude vytvorený a schválený, nevymýšľať chýbajúce detaily a nepovažovať staré katakombové plány za nadradené zadaniu projektu.

## Zachovanie existujúcej práce
- Pred úpravou alebo odstránením zdrojového súboru skontrolovať importy, dynamické načítania, assety, testy a zdieľané závislosti.
- Zachovať funkčné časti katakombového úseku, postavy, rigy, animácie, Jolt fyziku, ovládanie a použiteľné systémy.
- Neprepisovať engine ani funkčné systémy bez merateľného technického dôvodu a zdokumentovaného porovnania.
- Combat Lab je voliteľná testovacia scéna. Nie je povinnou etapou vývoja ani podmienkou integrácie do hlavnej hry.

## Efektívna práca a tokeny
1. Na začiatku úlohy načítať iba `PROJECT_STATUS.md` a relevantné schválené rozhodnutia.
2. Otvárať len súbory potrebné pre aktuálnu úlohu a ich priame závislosti.
3. Neopakovať už dokončený výskum, audity ani testy bez konkrétneho dôvodu.
4. Plánovať a implementovať v malých, overiteľných krokoch.
5. Po každom kroku spustiť relevantné testy a pravdivo zaznamenať výsledok.
6. Aktualizovať iba dotknuté dokumenty a stav projektu.
7. Nikdy nezamieňať návrh, implementáciu a overenú funkciu.

## Výskum a technické rozhodnutia
Pri významných mechanikách a architektúre porovnať relevantné profesionálne/AAA prístupy z dôveryhodných zdrojov. Overiť ich vhodnosť pre Android a dvojhráčový co-op. Zaznamenať zdroje, dátum a dôvod výberu. Neopakovať aktuálny výskum bez zmeny požiadaviek alebo nového problému.

## Pravdivosť a kvalita
- Nikdy netvrdiť, že funkcia, build, test, Android balík alebo online co-op funguje, ak to nebolo reálne overené.
- Pri každom dokončenom kroku uviesť zmenené súbory, commit, vykonané testy, výsledky a otvorené problémy.
- Sólo režim musí zostať funkčný aj pri vývoji co-op.
- Chrániť mobilný výkon, pamäť, teplotu, batériu a stabilitu siete.

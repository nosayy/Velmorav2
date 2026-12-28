# VELMORA · plán vývoja od buildu 042

**Priorita 058**. Pre novú štvoricu kapitol platí [aktuálne poradie šiestich fáz](IMPLEMENTATION-PLAN.md). Fáza 1 je uzavretá, fáza 2 má prvú interaktívnu scénu v temple.html. Staršie záznamy nižšie opisujú expedíciu.


**Aktualizácia 27. 12. 2026.** Platí pre nosayy/Velmorav2. Začni dokumentmi AGENTS.md, AUDIT.md a posledným záznamom v DEVELOPMENT-STATUS.md. Táto mapa určuje poradie práce, [plán kapitoly](CHAPTER-01.md) opisuje hrateľnosť a TESTING.md obsahuje overenie. Nové detaily deja sú pracovné návrhy. Stav „overené“ vždy platí iba pre uvedené prostredie.

## Aktuálne poradie vývoja
[IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md) nahrádza nižšie uvedené historické poradie siedmich blokov. [CHAPTER-01-REDESIGN.md](CHAPTER-01-REDESIGN.md) je pracovný návrh jednej mapy s ôsmimi lokalitami a cieľom 45 minút; celá kampaň má 8–12 hodín. Pred implementáciou dokonči Gate 0, audit a východiskové testy. Nové rozmery a časy nie sú overené hraním.

## Čo už vieme

Build 042 na hlavnej vetve (6291b65) má hrateľný začiatok a koniec. Prešlo 42 izolovaných testov a dve riadené trasy v Chromiu s fyzikou Jolt. Hráč sa v pôvodnom teréne 96 × 152 m presunie zo z = 6,2 k východu pri z = −106,6. Štyri mechanizmy sa ovládajú v samostatných paneloch. Štrnásť stavov úloh ešte nehovorí, koľko má hráč skutočných rozhodnutí. Zosuv je environmentálne riziko. V 042 chýbajú nepriateľské postavy, súboj, zmysluplný úkryt pred hliadkou aj odlákanie pozornosti.

Historické poradie z buildu 042 (ponechané ako záznam, nie aktuálny postup):

| Poradie | Hrateľný výsledok | Dôkaz potrebný na ďalší krok |
|---|---|---|
| 1 · Píla | Hliadka, kontakt, odlákanie, únik, obrana a prestup od rieky k mostu | Obe postavy prejdú až do úkrytu. Zásah cez stenu zlyhá, útok sa dá prerušiť, obchádzka funguje bez boja. |
| 2 · Záchrana | Hráč vidí, kde je technik, sleduje hladinu a fyzicky zaistí rebrík | Obe riešenia záchrany, chybné kotvenie, prerušenie a návrat bez straty lana. |
| 3 · Prieskum | Výšková cesta, zaistenie zostupu, skratka na návrat a stopa po tíme | Pred vstupom vidno cieľ a riziko. Skratka ostáva otvorená po načítaní. Pred lezením overiť celý objem kapsuly a bezpečný výstup. |
| 4 · Tiesňava | Vizuálne vedenie lana a brzda priamo na moste, spoločné riešenie aj sólo | Rozpojenie, pád, obnovenie z oboch strán, kontakt s mostom až po dosadnutí. |
| 5 · Úkryt | Zosuv mení dostupné kryty, odtok ukazuje tok v kameni, nález ovplyvní rozhovor | Prechod s dôkazom aj bez neho. Zlyhanie nesmie vyžadovať opakovať celý región. |
| 6 · Spojenie a výkon | Hrateľná kapitola na telefóne a s partnerom | Dva skutočné WebRTC klienty, návrat, odchod hostiteľa, dlhý priechod na POCO, porovnateľný záznam na každej trase. |
| 7 · Uzavretie kapitoly | Úvod, dialógy, finálne prostredie, prístupnosť a prvé hrania | Záznam od nových hráčov, opravené slepé miesta, zdokumentované licencie a otvorené nedostatky. Až potom vývoj kapitoly 2. |

Každý blok má priniesť aspoň jedno nové rozhodnutie v priestore. Samostatný panel, dlhšia cesta, zbieranie povinných súčiastok, nepriateľ s väčším zdravím alebo odpočet samy o sebe blok nesplnia. Pri nejasnom cieli oprav orientáciu. Pri prázdnej ceste ju skráť alebo prepoj s inou činnosťou. Pri jednoduchej prekážke najprv skús alternatívu s iným rizikom.

## Ako spolu súvisia pôvodné dokumenty

| Dokumenty | Použitie v nasledujúcich blokoch |
|---|---|
| GDD.md, CHAPTERS.md, STORY.md | Pôvodný námet a cieľ 8–12 hodín. Osem kapitol a časy zostávajú návrhom. |
| WORLD.md, ART-DIRECTION.md, ASSETS.md, ASSET-CATALOG.md | Rozvrhnúť výhľady, cesty a kryty. Zdroj, licencia a cena vykreslenia každého nového modelu pred nasadením. |
| CHARACTERS.md, DIALOGUES.md, SOUND-DESIGN.md | Rovnocenný priechod pre oboch protagonistov. Slovenské a anglické titulky aj pri dôležitom zvuku. Nahrávky a finálne animácie zostávajú otvorené. |
| COMBAT.md, PROGRESSION.md, PUZZLES.md | Čitateľná hrozba, obrana bez povinného zabíjania, trvalé dôsledky a návrat k pokusu. |
| ARCHITECTURE.md, COOP-DESIGN.md | Jolt, modulárny statický web, hostiteľ rozhoduje o svete a zásahoch. Hosť dostáva potvrdený výsledok. |
| PERFORMANCE-RESEARCH.md, TESTING.md, AUDIT.md, DEVELOPMENT-STATUS.md | Regresia, technické riziká, merania a výsledky na konkrétnom commite. |

## Záznam po každom bloku

Zapíš nové možnosti hráča, čo sa dá obísť, ktoré staré uloženia fungujú, lokálny test, CI a nasadenie. Skontroluj únik z každej oblasti aj po páde alebo odpojení. Zachovaj jeden joystick, otáčanie kamery a dva kontextové sloty. Hráčsky model, pohyb a animácie sú vyhradené samostatnej práci. Telá nepriateľov majú vlastné inštancie.

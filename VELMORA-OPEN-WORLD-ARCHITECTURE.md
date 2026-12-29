> **GPT-6.3 scope note:** This is a legacy/broad architecture proposal, not an independent authority or proof of implementation. Reconcile useful ideas against `MASTER-PLAN-WORKING-DRAFT.md`, `AGENTS.md` and `DECISIONS_LOG.md`. Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` for read order and autonomy. Do not load this entire file unless the active task requires its specific detail.

# VELMORA V2 — Architektúra otvoreného sveta a herného jadra

> **Stav dokumentu:** pracovný návrh na technické a herné schválenie. Tento dokument nemení existujúci herný runtime ani neoznačuje navrhované systémy za hotové.
>
> **Východisko:** vetva `main`, commit `7fe42a2271ead4e7de2e5d15ac569d097ac62754` (29. 12. 2026).

## 1. Vízia a hranice

VELMORA V2 má smerovať k 3D akčnému RPG dobrodružstvu v prepojenom otvorenom svete. Prieskum, súboje, pohyb v teréne, výbava, úlohy a hádanky majú byť rovnocenné herné činnosti. Hádanky nesmú byť jedinou pravidelnou náplňou hry.

Cieľový rozsah návrhu:
- prepojený svet rozdelený na regióny, lokality a dungeony;
- hrateľná sólo hra aj online kooperácia pre dvoch hráčov;
- dve hrateľné postavy: Mara Voss a Adam;
- boj, nepriatelia, schopnosti, inventár, výbava a dlhodobý postup postavy;
- hádanky a mechanizmy ako súčasť prieskumu, nie náhrada bojových a dobrodružných mechaník;
- mobilné zariadenia s orientáciou na šírku ako dôležitá cieľová platforma.

Toto je cieľová architektúra, nie tvrdenie, že všetky uvedené funkcie už existujú.

## 2. Čo zachovať z aktuálneho projektu

Aktívny vstup hry dnes vedie cez `index.html` do `temple.html?menu=1`. Aktuálna katakombová vetva obsahuje:
- Three.js renderovanie a Jolt fyziku;
- modely a existujúce animačné rigy Mary a Adama;
- základný pohyb, skok, prikrčenie, kameru a dotykové ovládanie;
- vodopád, brod, Bránu zatmenia, vlny, Oko sovy a Sieň lúčov;
- menu, grafické profily a dve lokálne pozície pre každú postavu.

Tieto systémy sa majú zachovať a rozširovať. Pred odstránením starého modulu treba vyhľadať všetky importy, dynamické odkazy a testy. Starý runtime sa nesmie omylom zameniť za aktuálny katakombový runtime.

## 3. Cieľová architektúra

### 3.1 Herné vrstvy

| Vrstva | Zodpovednosť | Navrhované moduly |
|---|---|---|
| Core | štart hry, konfigurácia, udalosti, čas simulácie | `src/core/` |
| World | regióny, streaming, lokality, kolízie a objekty | `src/world/` |
| Player | pohyb, schopnosti, animácie, stav postavy | `src/player/` |
| Combat | útoky, zásahy, obrana, poškodenie a smrť | `src/combat/` |
| AI | vnímanie, hliadky, pátranie, útoky a návrat | `src/ai/` |
| Items | inventár, zbrane, výbava, loot a spotrebné predmety | `src/items/` |
| Progression | XP, úrovne, schopnosti, úlohy a odomknutia | `src/progression/` |
| Interaction | kontextové akcie, páky, NPC a hádanky | `src/interaction/` |
| Network | miestnosti, spojenie, autorita a replikácia | `src/net/` |
| Save | verziované uloženie sveta a postáv | `src/save/` |
| UI/Input | HUD, menu, dotyk, kamera a prístupnosť | `src/ui/`, `src/input/` |

Moduly sú cieľové hranice zodpovednosti. Neznamená to, že treba naraz vytvoriť všetky priečinky alebo presúvať fungujúci kód bez testov.

### 3.2 Zásady závislostí

- Herné pravidlá nesmú byť pevne naviazané na DOM ani na konkrétnu obrazovku.
- Fyzika a herná simulácia používajú pevný krok 60 Hz; vykresľovanie môže bežať nezávislou frekvenciou.
- Hráč, AI aj sieťová replikácia používajú stabilné identifikátory entít.
- Svetové mechanizmy musia mať jednoznačný stav, ktorý možno uložiť a obnoviť.
- Animácia zobrazuje stav akcie; nesmie sama rozhodovať o platnosti zásahu alebo fyzikálnej kolízii.
- Herné systémy musia fungovať s klávesnicou aj mobilným dotykom.

## 4. Hrateľné postavy

Mara Voss a Adam používajú existujúce rigy a animačné základy. Herné systémy majú byť spoločné, no animácie, štatistiky a prípadné schopnosti môžu byť odlišné.

### Mara Voss
- Zachovať existujúci model, rig a animačný základ.
- Pripraviť samostatný 3D luk vytvorený v Blenderi.
- Lukostrelecký cyklus musí pokrývať zdvihnutie luku, založenie šípu, natiahnutie tetivy, mierenie, uvoľnenie šípu a návrat do idle.
- Šíp má byť fyzický projektil s kolíziou, zásahom a spotrebou munície.
- Animácia nesmie byť iba dekoratívna: fáza výstrelu musí byť zosúladená s hernou logikou.

### Adam
- Zachovať existujúci model, rig a animačný základ.
- Zdieľať všeobecné systémy pohybu, boja, inventára, interakcií a progresie.
- Špecifické zbrane a schopnosti určiť samostatným herným návrhom; nepriraďovať ich bez schválenia.

## 5. Základné herné mechaniky

Implementovať po malých overiteľných blokoch.

### 5.1 Pohyb a prekonávanie terénu
- chôdza, beh, šprint, skok a prikrčenie;
- zachytenie rímsy, visenie, ručkovanie, vytiahnutie a bezpečné pustenie;
- pád, plávanie alebo brodenie podľa potrieb regiónu;
- kolízne testy celej trajektórie, nie iba cieľovej pozície;
- bezpečné prerušenie animácie pri strate priestoru alebo kolízii.

### 5.2 Boj
- ľahký a silný útok, kombinácie a zotavenie po útoku;
- úskok a podľa finálneho návrhu blokovanie alebo odrazenie útoku;
- jasné aktívne okná zásahu naviazané na animáciu;
- zdravie, poškodenie, reakcie na zásah, zrazenie a smrť;
- zbrane a typy poškodenia cez konfigurovateľné dáta, nie pevné podmienky v slučke hry.

### 5.3 Lukostreľba
- podržanie akcie začne prípravu výstrelu;
- mierenie upravuje smer strely;
- uvoľnenie vytvorí projektil;
- zrušenie výstrelu nespotrebuje šíp;
- zásah vyhodnocuje fyzická kolízia a autoritatívna herná logika;
- otestovať nízku snímkovú frekvenciu, krytie, dosah a nulovú muníciu.

### 5.4 Nepriatelia a AI
- stavy: hliadka, podozrenie, pátranie, varovanie, útok, zotavenie a návrat;
- videnie potvrdené fyzikálnym raycastom;
- hluk závislý od povrchu, rýchlosti a prikrčenia;
- posledná známa poloha hráča po strate výhľadu;
- zásahy, smrť, odmeny a obnovenie stavu po načítaní.

### 5.5 RPG progresia
- XP a úrovne;
- strom schopností alebo iný prehľadný systém odomykania;
- inventár, zbrane, výbava, spotrebné predmety a loot;
- úlohy s trvalými príznakmi a jasnými podmienkami;
- vyváženie odmien a nepriateľov podľa regiónu.

Konkrétne štatistiky, vzácnosti predmetov, ekonomika a strom schopností zostávajú na samostatné herné rozhodnutie.

## 6. Online kooperácia pre dvoch hráčov

### 6.1 Požadovaný zážitok
- jeden hráč vytvorí miestnosť a dostane pozývací kód;
- druhý hráč sa pripojí zadaním kódu;
- hra priradí každému hráčovi jednu voľnú postavu;
- obaja vidia spoločný stav sveta, nepriateľov, predmetov, mechanizmov a úloh;
- odpojenie partnera nesmie poškodiť lokálny postup druhého hráča;
- po obnovení spojenia sa klienti zosynchronizujú s autoritatívnym stavom.

### 6.2 Sieťová architektúra
Staršie moduly `src/net/transport.js`, `protocol.js` a `replication.js` sú prototypový základ, nie hotová kooperácia aktuálneho chrámu.

Pred ich opätovným použitím treba:
1. preveriť načítanie PeerJS v aktívnom runtime a správanie na mobilných sieťach;
2. zaviesť identitu miestnosti, hráča a entity;
3. určiť autoritu sveta a fyziky; pre prvú verziu môže byť host autoritou herného sveta;
4. synchronizovať udalosti s identifikátormi a ochranou pred duplicitným vykonaním;
5. synchronizovať NPC, poškodenie, loot, úlohy, dvere a mechanizmy;
6. doplniť timeout, reconnect, zánik miestnosti a bezpečné opustenie;
7. obmedziť a validovať všetky vstupné správy aj ich veľkosť;
8. otestovať reálne dve zariadenia v rôznych sieťach.

Peer-to-peer spojenie cez PeerJS môže naraziť na NAT alebo obmedzenia mobilnej siete. Ak testy ukážu potrebu TURN alebo autoritatívneho servera, infraštruktúra sa musí rozhodnúť pred produkčným CO-OP vydaním.

### 6.3 Pravidlá synchronizácie
- Host rozhoduje o výsledku zásahu, lootovaní, spotrebovaní predmetov a zmene stavu sveta.
- Klient posiela požiadavku na akciu; nesmie si sám autoritatívne potvrdiť odmenu alebo zásah.
- Polohy hráčov sa interpolujú; dôležité udalosti sa posielajú samostatne a spoľahlivo.
- Snapshot musí mať verziu, identifikátor sveta a bezpečné limity.
- Pri odpojení sa zachová posledný potvrdený stav; nedokončené akcie sa nesmú duplikovať.

## 7. Ukladanie a obnova

Cieľový model oddeľuje postup sveta od postupu postáv.

| Záznam | Obsah |
|---|---|
| World Save | regióny, otvorené cesty, bossovia, úlohy, mechanizmy, zber |
| Character Save | úroveň, XP, schopnosti, inventár, výbava, zdravie |
| Player Profile | nastavenia, ovládanie, grafika a preferovaná postava |
| Session State | dočasné pozície, spojenie a neuložené akcie |

Požiadavky:
- dva používateľsky vyberateľné save sloty;
- jednoznačné ID sveta, slotu, postavy a checkpointu;
- verzovaná schéma a migrácia starších dát;
- záložná kópia pred prepísaním;
- validácia údajov pred obnovením;
- ukladať iba bezpečné checkpointy, nie prechodné animačné alebo fyzikálne stavy;
- pri CO-OP určiť, kto môže uložiť spoločný svet a kedy.

Súčasné lokálne kľúče `velmora.eclipse.<slot>.<hero>` treba zachovať čitateľné počas prechodného obdobia. Migráciu nerobiť bez testu starých pozícií.

## 8. Ovládanie a používateľské rozhranie

- primárny cieľ: mobil na šírku;
- jeden virtuálny joystick a kamera ovládaná ťahaním;
- najviac dve kontextové akčné tlačidlá na obrazovke;
- podržanie, ťuknutie a zrušenie akcie musia mať jednoznačné správanie;
- akcia sa nesmie stratiť pri prerušení dotyku alebo zmene orientácie;
- HUD musí zobrazovať zdravie, výdrž, muníciu a kontextové pokyny;
- klávesnica a myš zostávajú podporovanou alternatívou pri vývoji a testovaní.

Rozloženie tlačidiel sa musí testovať na skutočných telefónoch rôznych pomerov strán.

## 9. Výkon a technické limity

- zachovať Three.js a Jolt, kým merania nepreukážu dôvod na zmenu;
- regióny streamovať podľa vzdialenosti a viditeľnosti;
- uvoľňovať nepoužívané geometrie, materiály, textúry a animácie;
- obmedziť počet aktívnych AI podľa vzdialenosti a viditeľnosti;
- fyziku a dôležité herné udalosti nespomaľovať podľa FPS;
- päť grafických profilov je v aktuálnom chráme; ich rozpočty treba zmerať pre nový svet;
- cieľ 60 FPS (16,7 ms na snímku) je cieľ, nie potvrdený výkon na každom Androide.

Merania robiť na reálnych zariadeniach: priemerný čas snímky, 1 % low, pamäť, počet draw calls, počet trojuholníkov a zahrievanie počas dlhšieho hrania.

## 10. Poradie implementácie

| Fáza | Výstup | Brána na dokončenie |
|---|---|---|
| 0. Audit a stabilizácia | mapa aktívnych modulov, testov a závislostí | žiadne nejasné živé závislosti; základné testy opakovateľné |
| 1. Herné jadro | stav hráča, zdravie, výdrž, udalosti a save model | uloženie/obnova a stav postavy fungujú pre obe postavy |
| 2. Pohyb a animácie | skok, rímsy, visenie, vytiahnutie | fyzika a animácie bezpečné pri zlyhaní aj nízkom FPS |
| 3. Boj hráča | útok, úskok, zásah, poškodenie | deterministické zásahy a správne prerušenia |
| 4. Luk Mary | Blender luk, šíp, kompletný animačný cyklus | animácia, munícia, kolízie a zásahy sú zosúladené |
| 5. Prvý nepriateľ | hliadka, videnie, hluk, útok, smrť | boj aj pacifistický priechod sú hrateľné |
| 6. Základ RPG | inventár, výbava, loot, XP a schopnosti | progres sa bezpečne ukladá a obnovuje |
| 7. CO-OP vertikálny rez | dve zariadenia, spojenie, hráči, jeden nepriateľ a jeden mechanizmus | reálne spojenie, synchronizácia, reconnect a uloženie otestované |
| 8. Prvá ucelená oblasť | prieskum, NPC, úloha, boj, hádanka a odmena | celá oblasť hrateľná sólo aj v CO-OP |
| 9. Rozšírenie sveta | ďalšie regióny a dungeony | každá oblasť používa schválené systémy a prejde regresiou |

Nerozširovať mapu len preto, aby pribúdali miestnosti. Každá nová lokalita má priniesť nové rozhodnutie, schopnosť, nepriateľa, odmenu alebo príbeh.

## 11. Testovacia stratégia

### Automatické testy
- jednotkové testy bojových stavov, zásahov, inventára, progresie a migrácií;
- testy fyziky pri 30, 60 a 120 FPS;
- testy oboch rigov a všetkých animačných prechodov;
- sieťové testy duplicitných, oneskorených a neplatných správ;
- testy odpojenia hosta aj klienta;
- regresné testy starých chrámových checkpointov.

### Manuálne testy
- Android telefón s nízkym aj stredným výkonom;
- dve zariadenia v rôznych sieťach;
- prerušenie aplikácie a obnovenie;
- dlhé hranie s meraním teploty a pamäte;
- ovládanie jednou rukou a pri rôznych pomeroch strán.

CI úspech, syntaktická kontrola ani Chromium softvérové WebGL nenahrádzajú tieto testy.

## 12. Rozhodnutia, ktoré treba ešte potvrdiť

Tieto body sa nemajú potichu považovať za hotové rozhodnutia:
- či bude celý svet plne otvorený alebo rozdelený na veľké prepojené regióny;
- či bude CO-OP podporovať iba pozvanie priateľa alebo aj verejné miestnosti;
- či bude host vždy autoritou sveta alebo sa neskôr použije dedikovaný server;
- presné triedy, štatistiky a rozdiely medzi Marou a Adamom;
- finálny systém zbraní, výbavy, rarity a ekonomiky;
- či bude postup sveta zdieľaný medzi všetkými postavami v slote;
- minimálne podporované Android zariadenia a cieľové FPS.

## 13. Prvé konkrétne technické úlohy

1. Zostaviť importnú mapu aktívneho chrámového runtime a nepoužívaného starého runtime.
2. Zmerať a zdokumentovať stav `PlayerController`, `TraversalSystem`, rigov a animačnej knižnice.
3. Navrhnúť spoločný dátový model hráča a entity bez okamžitého prepísania fungujúceho pohybu.
4. Pripraviť malú bojovú testovaciu arénu s jedným nepriateľom.
5. Pripojiť prvý bojový systém na obe postavy.
6. Až po stabilizácii boja doplniť luk Mary.
7. Následne otestovať dva klienty na dvoch fyzických zariadeniach.

**Pravidlo zmien:** každá fáza má mať vlastný malý commit, testy, aktualizovaný stav vývoja a jasný dôkaz, že predchádzajúca funkčnosť zostala zachovaná.


## 14. Blender pipeline a päť grafických profilov

### 14.1 Tvorba obsahu v Blenderi

Väčšina 3D obsahu VELMORY sa bude modelovať a pripravovať v Blenderi. Platí to najmä pre:
- postavy, oblečenie, zbrane a doplnky;
- nepriateľov a zvieratá;
- budovy, ruiny, interiéry a dungeonové prvky;
- terénne objekty, vegetáciu a rekvizity;
- rigy, kostry a animačné klipy.

Blender bude zdrojový nástroj pre tvorbu a kontrolu aktív. Herný runtime nebude načítavať pracovné `.blend` súbory priamo. Exportované herné aktíva budú používať dohodnutý formát a exportné nastavenia; pre Three.js pipeline sa má ako prvá voľba overiť glTF/GLB.

Každý asset má mať:
- čistú topológiu a primeranú hustotu polygonov;
- správnu mierku, orientáciu, pivot a názvy;
- optimalizované UV a textúry;
- zdieľané materiály, kde je to vhodné;
- LOD varianty alebo možnosť automatického zjednodušenia pre vzdialené zobrazenie;
- správne rigovanie a pomenované animačné klipy, ak ide o animovaný objekt;
- kontrolu kolízií oddelenú od vizuálnej geometrie, ak detailná sieť nie je vhodná pre fyziku.

Pracovné zdrojové súbory Blenderu sa majú verzovať oddelene od optimalizovaných exportov. Export musí byť opakovateľný a kontrolovaný, aby sa rovnaký asset dal znovu zostaviť bez ručných opráv v hre.

### 14.2 Päť grafických profilov

Hra má päť grafických profilov, ktoré už existujú v aktuálnom chrámovom nastavení:
1. Low
2. Medium
3. High
4. Ultra
5. Extreme

Tieto profily musia ovplyvňovať nielen tiene a efekty, ale aj geometriu a hustotu vykresľovaných detailov. Základným nástrojom bude LOD (Level of Detail), vzdialenostné prepínanie, frustum/occlusion culling a rozpočty pre geometriu.

### 14.3 Geometria a trojuholníkové rozpočty

Počet trojuholníkov nie je jediným ukazovateľom výkonu. Spolu s ním sa musia merať draw calls, materiály, veľkosť textúr, tiene, animované kosti, častice, fyzikálne kolízie, pamäť a čas GPU/CPU.

Pre každý grafický profil sa zavedie samostatný rozpočet:
- maximálny počet viditeľných trojuholníkov v typickej scéne;
- maximálny počet trojuholníkov pre blízke postavy a nepriateľov;
- limity pre vzdialené objekty a vegetáciu;
- počet aktívnych tieňových svetiel a rozlíšenie tieňov;
- rozpočty textúr, draw calls, častíc a animovaných objektov.

Konkrétne číselné limity sa **nesmú odhadnúť naslepo**. Najprv sa zmerajú reprezentatívne scény na cieľových Android zariadeniach. Z nameraných výsledkov sa určia bezpečné limity pre každý profil a následne sa zaznamenajú do konfiguračných dát.

Očakávané správanie profilov:
- **Low:** najnižšie LOD, agresívnejšie zjednodušenie vzdialených objektov, obmedzené tiene a efekty;
- **Medium:** vyvážené LOD a obmedzené dynamické tiene;
- **High:** kvalitnejšie modely v strednej vzdialenosti a viac efektov;
- **Ultra:** vysoké LOD na väčšiu vzdialenosť, kvalitnejšie tiene a efekty;
- **Extreme:** najvyššia dostupná kvalita aktív, tieňov a efektov v rámci meraného rozpočtu zariadenia.

Profil nesmie meniť herné pravidlá, hitboxy, kolízie ani výsledky súbojov. Zmena profilu môže meniť iba vizuálnu kvalitu a výkonové nastavenia.

### 14.4 LOD pravidlá a konzistentnosť

- Blízka postava používa plný model a potrebné animačné detaily.
- So vzdialenosťou sa prepínajú ľahšie modely a zjednodušené materiály.
- Veľmi vzdialené objekty môžu používať impostory alebo sa vôbec nevykresľovať, ak nie sú viditeľné.
- LOD prepnutie nesmie meniť kolíznu geometriu ani polohu objektu.
- Pri animovaných postavách sa LOD musí testovať s rigom, skinningom a všetkými dôležitými animáciami.
- Všetkých päť profilov musí používať rovnaký herný stav a rovnaké sieťové dáta v CO-OP.

### 14.5 Grafické a obsahové testy

Pre každý profil sa otestuje tá istá reprezentatívna scéna:
- detailná postava Mary s lukom a animačným cyklom;
- Adam v boji;
- skupina nepriateľov;
- hustá vegetácia a vzdialený terén;
- dungeon s dynamickými svetlami;
- otvorený výhľad cez región.

Zaznamenať treba FPS a 1 % low, čas CPU/GPU, počet vykreslených trojuholníkov, draw calls, pamäť textúr, celkovú pamäť a zahrievanie. Profily sa schvália až po testoch na skutočných zariadeniach.

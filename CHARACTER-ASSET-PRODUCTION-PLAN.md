# VELMORA V2 — Plán výroby postáv Mara Voss a Adam

> **Stav:** produkčný plán a kontrolný zoznam. Nie je to tvrdenie, že všetky kroky sú hotové.
>
> **Dôležité východisko:** projekt už obsahuje postavy, expedičné GLB exporty, existujúce rigy a Blender nástroje. Cieľom nie je postavy bezdôvodne prerábať, ale bezpečne nadviazať na existujúce assety a doplniť chýbajúce časti.

## 1. Čo už v projekte existuje

Podľa aktuálneho `CHARACTERS.md` a nástrojov v repozitári:

- Mara Voss a Adam Kováč sú dve hrateľné postavy s existujúcimi expedičnými modelmi a rigmi.
- Modely používajú spoločný princíp: existujúci skeleton postavy a samostatnú váženú expedičnú geometriu.
- Projekt obsahuje Blender 4.3.2 workflow v `tools/expedition.py`, `tools/motion.py`, `tools/sample-heroes.cjs` a `tools/bake-heroes.py`.
- Postup exportu zahŕňa vzorkovanie póz z reálneho herného rigu a následné vytvorenie editovateľných Blender akcií.
- Mara má expedičné oblečenie, samostatný skinned mesh `Wayfinder • Jade Tank Top` a pomenované morph targets `SupportUp`, `SupportDown`, `BreathIn`, `BreathOut`.
- Adam má vlastnú expedičnú výstroj a existujúci rig; jeho vzhľad a rig sa nemajú meniť len kvôli úpravám Mary.
- Existujúce animačné vrstvy a runtime pohyb už pokrývajú viacero situácií. Niektoré pózy v Blenderi sú zatiaľ iba autorské assety, nie hotové hrateľné mechaniky.

Pred ďalšou výrobou sa musí vždy skontrolovať aktuálny `CHARACTERS.md`, `public/assets/manifest.json`, exportné skripty a posledné zmeny v assetoch. Tento plán nesmie prepísať novšie skutočnosti v zdrojovom repozitári.

## 2. Ciele vizuálneho smerovania

Obe postavy majú:
- pôsobiť ako dospelí, vierohodní členovia expedície vo fantasy svete;
- mať čitateľnú siluetu aj na menšom mobilnom displeji;
- mať vlastnú farebnú a materiálovú identitu;
- používať rovnaké technické štandardy mierky, rigovania a exportu;
- mať výstroj, ktorá sa pri behu, skoku, lezení a boji viditeľne nerozchádza s telom;
- zostať rozpoznateľné v Low aj Extreme profile.

Nevytvárať zbytočne nové skeletony. Zachovať kompatibilitu so súčasnými rigmi a herným kódom.

## 3. Mara Voss — produkčný plán

### 3.1 Zachovať a skontrolovať
- existujúci model hlavy, vlasy, mapy a kostrové transformácie;
- existujúci expedičný rig a váženú geometriu;
- jade expedičný top a kožený harness;
- field cases, dokumentačné puzdro a existujúce doplnky;
- morph targets `SupportUp`, `SupportDown`, `BreathIn`, `BreathOut`;
- existujúce runtime dýchanie a sekundárny pohyb.

Pred ďalším modelovaním urobiť vizuálny audit póz: idle, chôdza, beh, šprint, prikrčenie, skok, dopad, lezenie, mierenie a zásah. Zaznamenať clipping, deformácie, prieniky výstroja a chyby materiálov.

### 3.2 Výstroj a oblečenie
- udržať top ako samostatný skinned mesh;
- harness, popruhy a puzdrá oddeliť podľa potreby animácie a optimalizácie;
- preveriť prieniky popruhov cez ramená pri zdvihnutí rúk;
- zachovať štyri pomenované morph targets a ich význam;
- nové detaily pridávať iba vtedy, ak zlepšujú siluetu alebo čitateľnosť postavy;
- nevytvárať nové kosti len kvôli drobným dekoráciám.

### 3.3 Luk a lukostreľba — prioritná nová výroba
Luk musí byť samostatný Blender asset s jasným bodom uchopenia. Jeho konštrukcia má obsahovať:
- rukoväť prispôsobenú dlani Mary;
- horné a dolné rameno luku;
- tetivu s kontrolovanou geometriou a polohou;
- bod založenia šípu;
- samostatný šíp alebo šípový asset s orientáciou pre projektil.

Luk sa má pripojiť k existujúcej ruke/rig-u bez zmeny kostry postavy. Tetiva a šíp musia vizuálne sedieť v póze mierenia. Ak bude potrebný pomocný rig luku, má byť lokálny pre asset a nesmie meniť základnú kostru Mary.

### 3.4 Povinné animačné klipy
1. `Bow_Equip` — vytiahnutie a zdvihnutie luku.
2. `Bow_Nock` — založenie šípu.
3. `Bow_Draw` — natiahnutie tetivy.
4. `Bow_Aim_Loop` — držanie mierenia; kompatibilné s dýchaním.
5. `Bow_Release` — uvoľnenie šípu.
6. `Bow_FollowThrough` — krátke dokončenie výstrelu.
7. `Bow_ReturnToIdle` — bezpečný návrat do pokojového stavu.
8. `Bow_Cancel` — zrušenie prípravy bez spotrebovania šípu.

Klipy majú mať čisté prechody, správny kontakt rúk a nesmú zanechať ruku alebo tetivu v nesprávnej polohe po prerušení akcie.

### 3.5 Väzba animácie na hernú logiku
- projektil sa vytvorí iba pri potvrdenej udalosti uvoľnenia;
- munícia sa odpočíta iba pri skutočnom výstrele;
- zrušenie mierenia nespotrebuje šíp;
- zásah vyhodnocuje herná fyzika a autoritatívna herná logika;
- vizuálna animácia nesmie sama udeľovať poškodenie;
- pri nízkom FPS nesmie dôjsť k dvojitému výstrelu alebo strate projektilu.

## 4. Adam Kováč — produkčný plán

### 4.1 Zachovať
- existujúci model a rig;
- ochrovú pracovnú vestu;
- survey canister, zvinutú prikrývku, batoh s emblémom a bočnú lampu;
- existujúce materiály a animácie.

Adamov rig ani materiály nemeníme ako vedľajší efekt práce na Mare. Najprv vykonať rovnaký audit póz a deformácií ako pri Mare.

### 4.2 Ďalšie vybavenie
Doplňujúce vybavenie sa navrhne až po potvrdení jeho bojového štýlu a hernej funkcie. Nepridávať konkrétnu zbraň, štít alebo nový mechanizmus bez herného rozhodnutia. Všetky doplnky musia mať samostatné body uchytenia a nesmú prekážať pohybu.

### 4.3 Animácie
Najprv preveriť existujúce close-combat, dodge, injury, interaction a movement vrstvy. Chýbajúce klipy doplniť podľa reálnych herných stavov:
- pripravený postoj a idle;
- ľahký a silný útok;
- obranná reakcia alebo blok, ak bude súčasťou schváleného bojového systému;
- úskok a zotavenie;
- zásah a návrat do postoja;
- interakcia a manipulácia s predmetom.

Tieto názvy sú plánované klipy, nie potvrdenie, že príslušné herné mechaniky už existujú.

## 5. Spoločné technické štandardy

- Blender 4.3.2 podľa aktuálne zdokumentovaného workflow; verziu meniť iba po overení reprodukovateľnosti.
- Zachovať existujúce názvy kostí a hierarchiu.
- Používať stabilné názvy akcií a morph targets.
- Exportovať glTF/GLB a testovať výsledok v aktívnom Three.js runtime.
- Zdrojové `.blend` súbory ponechať editovateľné; exporty generovať reprodukovateľne.
- Nezlučovať zbytočne samostatné vybavenie s telom postavy.
- Kolízne kapsuly, hitboxy a gameplay body nesmú byť odvodené z vizuálnych LOD modelov.
- Každá zmena exportu musí aktualizovať manifest a prejsť kontrolou licencií, veľkosti, materiálov, rigov a animácií.
- Nepoužívať cudzie modely alebo animácie bez zaznamenanej licencie a atribúcie.

## 6. Kontrola kvality

Pre každú postavu otestovať rovnakú sadu póz a pohybov:
- idle a dýchanie;
- chôdza, beh a šprint;
- prikrčenie;
- skok a dopad;
- otočenie tela a kamery;
- interakcia s predmetom;
- bojové animácie;
- prechod do a z každej akcie;
- Low, Medium, High, Ultra a Extreme.

Pre Maru navyše:
- luk v ruke pri idle a pohybe;
- založenie šípu;
- plné natiahnutie tetivy;
- mierenie z rôznych uhlov kamery;
- uvoľnenie a follow-through;
- zrušenie výstrelu;
- prázdna munícia;
- prerušenie animácie zásahom alebo úskokom.

Pre Adama navyše:
- kontrola popruhov, kanistra a prikrývky pri pohybe;
- kontrola kontaktu rúk so zbraňou alebo predmetom podľa schváleného vybavenia.

Každý problém zaznamenať s názvom klipu, pózou, profilom a krokom na reprodukciu. Neoznačiť postavu za hotovú len podľa statického renderu.

## 7. Poradie prác

| Poradie | Úloha | Výstup / podmienka dokončenia |
|---|---|---|
| 1 | Audit aktuálnych GLB, rigov a Blender skriptov | potvrdené zdrojové súbory, exporty, licencie a známe chyby |
| 2 | Regresný test Mary a Adama | obe postavy fungujú bez zmeny herného správania |
| 3 | Samostatný luk a šíp Mary | správna mierka, úchop, tetiva, body uchytenia a export |
| 4 | Lukostrelecké klipy Mary | celý cyklus a čisté prerušenia |
| 5 | Napojenie na herný výstrel | jeden výstrel = jeden projektil a jedna spotrebovaná munícia |
| 6 | Audit a cielené doplnenie Adama | zachovaný rig a konzistentná výstroj |
| 7 | Spoločný vizuálny a výkonový test | päť profilov, reálne Android zariadenia |
| 8 | Aktualizácia manifestov a dokumentácie | reprodukovateľný export a CI kontrola |

## 8. Čo sa nesmie robiť

- Nezačínať od nuly a nevyhadzovať existujúce modely alebo rigy bez technického dôvodu.
- Nepremenovávať kosti ani existujúce animačné klipy bez kontroly všetkých referencií v kóde.
- Nepovažovať Blender pózu za hotovú hernú mechaniku.
- Nepridávať nové kosti, fyziku alebo zložité simulácie len kvôli vizuálnemu detailu.
- Nemeníť kolízie a bojové pravidlá podľa grafického profilu.
- Neoznačiť export za finálny bez testu v Three.js a na Android zariadení.
- Neobnovovať nútenú pózu s lukom v hlavnom menu pred dokončením a otestovaním plnohodnotnej animácie.

## 9. Kritériá dokončenia

**Mara:** existujúci model a rig zachované; samostatný luk a šíp správne pripojené; celý animačný cyklus funkčný; herná logika výstrelu synchronizovaná; žiadne zásadné prieniky alebo chyby na cieľových zariadeniach.

**Adam:** existujúci model a rig zachované; výstroj stabilná pri pohybe; schválené bojové a interakčné animácie otestované; bez regresie ovládania a kolízií.

**Obe postavy:** export je reprodukovateľný, manifest aktuálny, licencie zdokumentované, päť grafických profilov nemení herné pravidlá a testy prejdú v aktívnom runtime.


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

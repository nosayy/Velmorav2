# VELMORA V2 — Blender Asset Pipeline

> **Stav dokumentu:** pracovný technický štandard pre tvorbu a import 3D assetov. Neznamená, že pipeline je už implementovaná v runtime.
>
> **Cieľ:** vytvárať väčšinu 3D obsahu v Blenderi a bezpečne ho pripravovať pre Three.js, Android a päť grafických profilov.

## 1. Základné pravidlá

1. Blender je primárny nástroj na tvorbu a úpravu 3D modelov, rigov, animácií a scén.
2. Herný runtime načítava optimalizované exporty glTF/GLB; súbory `.blend` sú zdrojové pracovné súbory, nie runtime assety.
3. Každý asset má stabilné ID, vlastníka/typ, verziu a jasne určený účel.
4. Vizuálna geometria, kolízna geometria a herná logika sú oddelené.
5. Päť grafických profilov mení iba vizuálnu náročnosť. Nesmú meniť hitboxy, kolízie, dosah zbraní, poškodenie ani výsledok súboja.
6. Žiadne pevné číselné limity trojuholníkov sa neurčia odhadom. Najprv sa zmerajú reprezentatívne scény na reálnych Android zariadeniach.
7. Existujúce modely, rigy, animácie, pohyb a uložené pozície sa zachovajú. Pred výmenou assetu sa overia všetky jeho odkazy a testy.

## 2. Navrhovaná štruktúra assetov

Prispôsobiť existujúcej štruktúre repozitára; nevytvárať paralelné duplicitné adresáre bez kontroly.

```text
assets/
  source/
    characters/
      mara/
      adam/
    enemies/
    animals/
    weapons/
    environment/
    architecture/
    props/
    vehicles/
  exports/
    characters/
    enemies/
    animals/
    weapons/
    environment/
    architecture/
    props/
  textures/
  manifests/
  previews/
```

- `source/`: zdrojové `.blend` súbory a prípadné pomocné zdroje.
- `exports/`: optimalizované GLB/glTF určené pre hru.
- `textures/`: textúry, ak sa nespracúvajú priamo do exportu.
- `manifests/`: metadáta, varianty, LOD a mapovanie názvov.
- `previews/`: náhľady pre kontrolu; nie sú hernou závislosťou.

Veľké zdrojové súbory a binárne dáta sa majú verzovať uvážene. Ak sa použije Git LFS, musí byť nastavený a overený v CI aj v pracovnom prostredí.

## 3. Jednotky, mierka a orientácia

- Používať konzistentnú mierku v metroch a Blender Unit Scale nastavený na 1.0.
- Pred exportom overiť rozmery modelu v reálnych herných jednotkách.
- Zvoliť jednu dohodnutú orientáciu exportu a dodržať ju vo všetkých assetoch; glTF používa pravotočivý súradnicový systém s osou Y nahor.
- Transformácie objektov aplikovať pred exportom tam, kde to nepoškodí rig alebo animáciu.
- Názvy a osi kostí musia byť stabilné; po prvom schválenom rige sa nemenia bez migračného plánu.
- Každý asset musí mať zdokumentovanú referenčnú mierku, napríklad výšku postavy alebo šírku dverí.

## 4. Názvy, kolekcie a pivoty

Používať čitateľné a stabilné názvy bez automatických prípon typu `.001`.

Príklady:
- `CHR_Mara_Body`, `CHR_Mara_Bow`, `CHR_Mara_Arrow`
- `CHR_Adam_Body`
- `WPN_Bow_Mara`, `WPN_Sword_Adam`
- `ENV_Tree_Oak_L01`, `PRP_Chest_Wood`
- `COL_Player_Main`, `COL_Weapon_Hit`

Odporúčané kolekcie v Blenderi:
- `GEO` — renderovaná geometria;
- `RIG` — armature a rig pomocné prvky;
- `ANIM` — akčné klipy a pomocné animačné objekty;
- `COLLISION` — kolízne objekty;
- `ATTACHMENTS` — body pripojenia zbraní, výstroja a efektov;
- `LIGHTS_CAMERAS` — iba ak sú potrebné pre náhľad alebo špecifickú scénu.

Pivot/origin musí zodpovedať použitiu:
- postava: stabilný bod pri nohách/stred základne;
- zbraň: bod uchopenia alebo montážny bod;
- dvere, páky a otočné mechanizmy: os otáčania;
- predmet na zdvihnutie: logický bod uchopenia;
- vegetácia: základňa kmeňa/stebla.

Pri každom interaktívnom objekte sa overí, že pivot umožňuje očakávanú rotáciu alebo animáciu bez posúvania mimo osi.

## 5. Geometria a topológia

- Modelovať čistú, účelovú topológiu; vyhnúť sa skrytým vnútorným plochám a zbytočnej geometrii.
- Kontrolovať normály, ne-manifold hrany, zdvojené vrcholy a prekrývajúce sa plochy.
- Modifikátory musia mať pri exporte predvídateľný výsledok. Aplikovať ich len po schválení a zachovať upraviteľný zdrojový súbor.
- Vyhnúť sa extrémne hustej geometrii tam, kde siluetu alebo detail lepšie zabezpečí normálová mapa.
- Zdieľať geometriu a materiály medzi opakovanými objektmi, ak je to vhodné.
- Zachovať dostatočnú hustotu v kĺboch a ohyboch postáv, aby deformácia pri animácii nebola viditeľne poškodená.

## 6. UV, textúry a materiály

- Každý renderovaný mesh musí mať platné UV mapovanie.
- Texel density udržiavať konzistentnú v rámci jednej sady assetov.
- Používať PBR materiály kompatibilné s glTF/Three.js.
- Názvy materiálov musia byť stabilné a popisné, napríklad `MAT_Metal_Iron`, `MAT_Leather_Dark`, `MAT_Cloth_Linen`.
- Minimalizovať počet materiálových slotov a textúrnych atlasov tam, kde to nezhoršuje kvalitu.
- Nepoužívať Blender shader uzly, ktoré sa pri glTF exporte nepodporujú, bez bake alebo náhradného riešenia.
- Overiť správne mapovanie base color, metallic-roughness, normal, occlusion a emissive.
- Transparentné materiály používať obmedzene; alpha blending môže byť nákladný a spôsobovať problémy s radením.
- Textúry komprimovať a vytvárať mipmapy podľa overeného runtime pipeline. Formát kompresie vybrať podľa podpory cieľových Android zariadení; nepredpokladať, že jeden formát funguje všade.

## 7. LOD a päť grafických profilov

Každý vhodný asset má mať sadu úrovní detailu (LOD). Počiatočný pracovný model:

- LOD0 — najdetailnejší model pre blízky záber;
- LOD1 — zjednodušený model;
- LOD2 — vzdialený model;
- LOD3 — veľmi vzdialený model alebo impostor, ak je vizuálne vhodný.

Nie každý malý predmet potrebuje všetky LOD. Pri postavách, veľkých nepriateľoch, stromoch, budovách a opakovaných objektoch je LOD prioritou.

| Grafický profil | Zámer |
|---|---|
| Low | agresívnejšie prepínanie na nižšie LOD, menšie textúry, obmedzené efekty a tiene |
| Medium | vyvážená kvalita a výkon, konzervatívne vzdialenosti LOD |
| High | vyššia kvalita modelov a textúr, dlhšie zachovanie detailu |
| Ultra | vysoká vizuálna kvalita pri dostatočnom výkone zariadenia |
| Extreme | najvyššia dostupná kvalita; stále s ochranou pamäte a teploty |

Presné vzdialenosti prepínania, limity trojuholníkov, rozlíšenia textúr a počty súčasne viditeľných objektov sa určia až po profilovaní. Nepriraďovať vymyslené univerzálne čísla.

### Merací postup

1. Vytvoriť rovnakú testovaciu scénu pre všetkých päť profilov.
2. Zmerať FPS, frame time, 1 % low, počet vykreslených trojuholníkov, draw calls, GPU/CPU čas, pamäť a zahrievanie.
3. Testovať krátku aj dlhú hernú reláciu na slabšom, strednom a výkonnejšom Android zariadení.
4. Zaznamenať vzdialenosti prepínania a kvalitu, pri ktorej sa LOD viditeľne mení.
5. Nastaviť rozpočty podľa nameraných dát a opakovať test po väčších zmenách assetov alebo renderera.

## 8. Rigy a animácie postáv

- Zachovať existujúce rigy Mary a Adama, kým audit nepreukáže konkrétny problém.
- Kostra má mať konzistentné názvy, hierarchiu a orientáciu kostí.
- Odstrániť nepoužívané kosti a pomocné objekty z exportu, ak nie sú potrebné.
- Kontrolovať váhy, deformácie ramien, lakťov, zápästí, kolien a členkov.
- Animácie exportovať ako samostatné, jasne pomenované klipy.
- Klipy majú mať jednoznačné správanie: loop alebo one-shot, povolené prerušenia a návratový stav.
- Herné udalosti (napr. okamih výstrelu alebo aktívne okno úderu) musia byť synchronizované s herným stavom, nie odvodené iba z vizuálneho efektu.
- Root motion používať iba po výslovnom rozhodnutí; inak zostáva pohyb riadený herným controllerom a animácia ho vizuálne dopĺňa.
- Otestovať prechody medzi idle, pohybom, útokom, zásahom, pádom a interakciou.

### 8.1 Špeciálne požiadavky — luk Mary Voss

Luk je samostatný 3D asset vytvorený v Blenderi, nie natrvalo zlúčený s telom postavy. Má mať stabilný bod uchopenia a samostatný bod pre šíp/tetivu.

Požadovaný animačný cyklus:
1. vytiahnutie a zdvihnutie luku;
2. založenie šípu;
3. natiahnutie tetivy;
4. mierenie a udržiavanie napnutia;
5. uvoľnenie šípu;
6. návrat do idle.

Šíp je samostatný herný projektil. Jeho vizuálne uvoľnenie musí zodpovedať vytvoreniu projektilu v hernej logike. Zrušenie mierenia nesmie spotrebovať muníciu. Overiť ľavé/pravé natočenie, kameru, dotykové ovládanie a animáciu pri nízkom FPS.

## 9. Kolízna geometria a herné body

- Kolízne meshe držať oddelene od vizuálnych meshí.
- Používať čo najjednoduchšie kolízne tvary, ktoré správne reprezentujú herný priestor.
- Neexportovať zbytočne detailnú vizuálnu geometriu ako fyzikálnu kolíziu.
- Zbrane môžu mať samostatné body zásahu; tie musia byť definované hernou logikou a testované.
- Označiť body pre spawn, interakciu, uchopenie, zbraň, kameru a efekty stabilnými názvami.
- Vizuálne LOD nesmie meniť kolíznu geometriu ani polohu herných bodov.

## 10. Export do glTF/GLB a kontrola v Three.js

- Preferovať GLB pre samostatný asset s vloženými dátami; použiť glTF s externými textúrami, ak to lepšie vyhovuje existujúcemu build procesu.
- Použiť oficiálny Blender glTF 2.0 exportér a zdokumentovať verziu Blenderu a exportné nastavenia.
- Pred exportom skontrolovať mierku, orientáciu, aplikované transformácie, názvy, materiály, UV, rig a animácie.
- Po exporte načítať súbor v skutočnom Three.js runtime, nie iba v Blenderi alebo všeobecnom GLB prehliadači.
- Skontrolovať konzolu, materiály, normály, textúry, animácie, kostru, mierku a výkon.
- Každý export musí byť reprodukovateľný zo zdrojového súboru a zdokumentovaných nastavení.

## 11. Manifest assetov

Pre dôležité assety udržiavať manifest s minimálne týmito údajmi:

- stabilné ID a cesta k exportu;
- kategória a verzia assetu;
- mierka a orientácia;
- zoznam LOD úrovní;
- zoznam animačných klipov a ich typ (loop/one-shot);
- materiály a textúry;
- informácia o kolíziách;
- body pripojenia a interakčné body;
- minimálny podporovaný grafický profil, ak existuje;
- poznámky o obmedzeniach a známych problémoch.

Manifest má byť zdrojom pravdy pre import a validáciu; názvy súborov samy osebe nemajú nahrádzať herné ID.

## 12. Automatická validácia pred commitom

Postupne doplniť kontrolný skript alebo build krok, ktorý vie overiť:
- či exportovaný súbor existuje a dá sa načítať;
- či manifest odkazuje na platnú cestu;
- či nechýbajú textúry a materiály;
- či sú názvy objektov a animačných klipov unikátne;
- či sú rozmery a mierka v očakávanom rozsahu;
- či asset neobsahuje nepovolené alebo nečakané objekty;
- či počet trojuholníkov a veľkosť súboru neprekračujú schválený rozpočet pre daný asset/LOD;
- či postava obsahuje očakávanú kostru a animačné klipy;
- či sú kolízne objekty oddelené a označené;
- či GLB prejde načítaním v testovacom Three.js prostredí.

Kým sa limity nezmerajú, validácia môže reportovať počty a varovať, ale nemá zlyhať na vymyslených číselných hraniciach.

## 13. Kontrolný zoznam podľa typu assetu

### Hrateľná postava
- [ ] správna mierka a pivot;
- [ ] schválený rig a deformácie;
- [ ] idle, pohyb a potrebné akčné klipy;
- [ ] body pre kameru, ruky a výstroj;
- [ ] LOD varianty podľa potreby;
- [ ] samostatná kolízna reprezentácia;
- [ ] test v Three.js na Android zariadení.

### Zbraň a výstroj
- [ ] správny bod uchopenia;
- [ ] správna orientácia pri pripojení ku kostre;
- [ ] oddelené vizuálne a herné body zásahu;
- [ ] materiály a textúry optimalizované;
- [ ] animácia kompatibilná s rigom postavy.

### Prostredie a architektúra
- [ ] pivot a mierka podľa herného gridu;
- [ ] kolízie oddelené od vizuálnej geometrie;
- [ ] opakované časti zdieľajú geometriu a materiály;
- [ ] LOD a culling pre vzdialené objekty;
- [ ] bez neviditeľnej zbytočnej geometrie.

### Nepriatelia a zvieratá
- [ ] rig a animačné stavy;
- [ ] body pre útok, zásah a efekty;
- [ ] čitateľná silueta na Low aj Extreme;
- [ ] LOD nesmie meniť hitboxy ani herné správanie.

## 14. Poradie zavedenia pipeline

1. Vybrať jeden existujúci asset a zdokumentovať jeho aktuálny Blender → GLB → Three.js postup.
2. Overiť exportné nastavenia na existujúcom rige Mary a Adamovi bez zmeny ich herného správania.
3. Vytvoriť a otestovať samostatný luk Mary a animačný cyklus.
4. Pripraviť jednoduchý environment asset s oddelenou kolíziou a LOD.
5. Zmerať päť grafických profilov na reprezentatívnych Android zariadeniach.
6. Až potom stanoviť konkrétne rozpočty, automatické limity a pravidlá pre hromadnú tvorbu.
7. Zaviesť validáciu do CI a vyžadovať ju pre nové alebo aktualizované exporty.

## 15. Kritériá prijatia

Pipeline možno označiť za zavedenú až keď:
- zdrojový Blender súbor možno reprodukovateľne exportovať;
- GLB sa načíta v aktívnom Three.js runtime;
- materiály, mierka, rig a animácie sú správne;
- kolízie a herné body sú nezávislé od vizuálneho LOD;
- všetkých päť profilov funguje bez zmeny herných pravidiel;
- reprezentatívne scény prejdú meraním na reálnych Android zariadeniach;
- automatická validácia zachytí chýbajúce a neplatné assety.

**Dôležité:** Tento dokument stanovuje pravidlá a plán. Samotné pravidlá ešte nevytvárajú modely, LOD, exportné skripty ani runtime optimalizáciu.


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

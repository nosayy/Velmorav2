# VELMORA V2 — Mobile Combat & Touch Controls

> **Stav:** návrh herného ovládania a implementačná špecifikácia. Tento dokument sám osebe nemení herný runtime.
>
> **Hlavný cieľ:** boj musí byť od začiatku navrhnutý pre dotykové ovládanie na mobile v orientácii na šírku. Má byť intuitívny, plynulý a čitateľný, s inšpiráciou v princípoch hier Horizon a Tomb Raider, nie ich kopírovaním.

## 1. Základné rozhodnutie

VELMORA nebude používať zmenšené PC ovládanie s množstvom drobných tlačidiel. Mobilný boj bude založený na:
- ľavom virtuálnom joysticku pre pohyb;
- pravej ploche na ovládanie kamery;
- malom počte veľkých kontextových akčných tlačidiel;
- mäkkej asistencii zameriavania;
- automatickom prepínaní medzi prieskumom a bojovým rozložením;
- jasnej spätnej väzbe pre zásah, úskok, blok, mierenie a interakciu.

Všetky dôležité akcie musia byť dostupné bez presúvania rúk cez celý displej. Rozloženie musí podporovať súčasný pohyb, otáčanie kamery a vykonanie akcie.

## 2. Rozloženie obrazovky

### 2.1 Ľavá strana — pohyb
- Virtuálny joystick v ľavej dolnej časti.
- Ťahanie určuje smer a intenzitu pohybu.
- Jemný pohyb joysticku znamená chôdzu; väčšie vychýlenie beh.
- Samostatné tlačidlo šprintu sa zobrazí iba ak sa ukáže potrebné pri testoch; preferovať podržanie alebo dvojité vychýlenie joysticku, aby sa nezahltila obrazovka.
- Kontextové automatické pohyby (napr. prekonanie nízkej prekážky) nesmú hráča bez upozornenia strhnúť do nebezpečnej situácie.

### 2.2 Pravá strana — kamera
- Ťahanie po pravej ploche otáča kameru.
- Citlivosť sa dá nastaviť v menu.
- Kamera má obmedziť prudké preklápanie a vyhnúť sa geometrii.
- Pri zameraní nepriateľa môže kamera jemne pomáhať udržať cieľ v zábere, ale hráč si zachová kontrolu.
- Dotyk na akčnom tlačidle nesmie súčasne spustiť nechcené otočenie kamery.

### 2.3 Akčné tlačidlá
Základná obrazovka má zobrazovať najviac tri hlavné bojové tlačidlá naraz plus kontextovú interakciu, ak je potrebná. Tlačidlá musia mať dostatočnú dotykovú plochu, odstupy a nesmú sa prekrývať s okrajmi displeja alebo systémovými gestami.

Pracovné rozloženie:
- hlavná akcia: útok alebo výstrel;
- obranná akcia: úskok alebo blok podľa postavy a stavu;
- sekundárna akcia: silný útok, schopnosť alebo prepnutie režimu;
- kontextová akcia: interakcia, loot alebo prekonanie prekážky.

Presné pozície a veľkosti sa určia testovaním na rôznych uhlopriečkach a pomeroch strán. Nepredpokladať, že jedno rozloženie sedí každému.

## 3. Režimy ovládania

### 3.1 Prieskum
- joystick a kamera sú stále dostupné;
- kontextové tlačidlo sa zobrazí pri interakcii, lezení alebo zbieraní;
- bojové tlačidlá sa nezobrazujú zbytočne;
- kamera sa môže mierne automaticky centrovať po dlhšom čase bez vstupu, nikdy však počas presného mierenia alebo aktívneho boja.

### 3.2 Boj
- bojový režim sa aktivuje pri zistení hrozby alebo po manuálnom zameraní;
- nepriateľský cieľ sa označí čitateľným indikátorom;
- hlavná a obranná akcia sa zväčšia alebo zvýraznia;
- HUD ukazuje zdravie, výdrž a relevantnú muníciu;
- opustenie boja nesmie spôsobiť náhly skok kamery.

### 3.3 Mierenie Mary
- podržanie tlačidla mierenia aktivuje luk;
- pravá plocha upravuje presný smer;
- samostatná akcia uvoľní šíp;
- mierna asistencia môže spomaliť pohyb zameriavača pri prechode cez slabé miesto, ale nesmie automaticky garantovať zásah;
- zrušenie mierenia vráti postavu do pohybu bez spotrebovania šípu;
- pri držaní mierenia musí zostať možné upravovať kameru bez neúmyselného výstrelu.

### 3.4 Boj Adama zblízka
- hlavná akcia vykoná ľahký útok;
- podržanie alebo sekundárna akcia vykoná silný útok podľa stavu;
- obranná akcia vykoná úskok alebo blok/parry podľa schváleného bojového návrhu;
- smer pohybu a kamera určujú orientáciu útoku;
- kombinácie vznikajú z načasovania a stavu animácie, nie z nutnosti rýchlo stláčať veľa tlačidiel.

## 4. Asistencia zameriavania a kamera

Zameriavanie má mať tri úrovne:
1. **Bez asistencie:** hráč mieri úplne sám.
2. **Jemná asistencia:** kamera alebo zameriavač mierne pomáha sledovať vhodný cieľ.
3. **Silnejšia asistencia:** voliteľná pomôcka pre prístupnosť a hráčov preferujúcich jednoduchšie ovládanie.

Asistencia nesmie:
- preskakovať na cieľ cez prekážku;
- meniť zásah na automatický bez ohľadu na smer a vzdialenosť;
- prepisovať rozhodnutie hráča pri výbere cieľa;
- narúšať kooperáciu alebo autoritatívnu kontrolu zásahov.

Pri viacerých nepriateľoch má výber cieľa preferovať cieľ v smere kamery a v dosahu, nie automaticky najslabšieho nepriateľa mimo záberu.

## 5. Rozdielne ovládanie postáv

### Mara — luk a mobilita
- podržanie mierenia vytiahne luk a vstúpi do aim režimu;
- potiahnutie pravej plochy nastavuje smer a výšku;
- tlačidlo výstrelu uvoľní šíp;
- obranné tlačidlo vykoná úskok;
- sekundárna akcia môže aktivovať špeciálny typ šípu alebo schopnosť, ak je odomknutá;
- munícia a vybraný typ šípu sú stále čitateľné;
- streľba počas pohybu má jasné obmedzenia a animácie.

### Adam — boj zblízka
- ťuknutie hlavnej akcie spustí ľahký útok;
- podržanie alebo samostatná sekundárna akcia spustí silný útok;
- obranné tlačidlo vykoná úskok; blok/parry bude samostatne testovaný, aby sa ovládanie nepreplnilo;
- smer útoku vychádza z pohybu a kamery;
- kombo systém toleruje prirodzené oneskorenie dotyku a nevyžaduje presné rytmické spamovanie.

Obe postavy musia mať rovnocennú schopnosť prežiť a dokončiť obsah. Rozdiel má byť v štýle, nie v tom, že jedna postava je na dotyku neovládateľná.

## 6. Prístupnosť a prispôsobenie

V nastaveniach ponúknuť:
- citlivosť kamery;
- invertovanie vertikálnej osi;
- veľkosť a priehľadnosť ovládacích prvkov;
- pozíciu alebo rozloženie akčných tlačidiel, ak to UI architektúra dovolí;
- intenzitu asistencie zameriavania;
- vibrácie zapnúť/vypnúť;
- možnosť podržania alebo prepínania aim režimu;
- ľavácka alternatíva rozloženia.

Nastavenia musia byť uložené v používateľskom profile, nie v spoločnom svete kampane.

## 7. Technické požiadavky na dotyk

- Každý dotyk má identifikátor pointeru; joystick, kamera a tlačidlá musia vedieť pracovať súčasne.
- Dotyk začatý na tlačidle nesmie byť omylom interpretovaný ako ťahanie kamery.
- Pri strate pointeru, prepnutí aplikácie alebo zmene orientácie sa vstupy bezpečne uvoľnia.
- Zrušenie aim režimu nesmie vystreliť.
- Opakované pointer eventy nesmú vyvolať dvojitý útok.
- UI musí rešpektovať safe areas a okraje displeja.
- Input sa musí spracovať nezávisle od FPS; dlhý frame nesmie stratiť krátky stisk.
- Haptická odozva je doplnok, nie jediný signál úspešnej akcie.

## 8. Online kooperácia

- Každý klient posiela zámer akcie, nie autoritatívny výsledok.
- Host/autorita potvrdzuje zásahy, poškodenie, muníciu, výdrž a cooldowny.
- Zameriavanie a kamera zostávajú lokálne; výsledná strela/útok sa validuje na autorite.
- Obaja hráči musia vidieť konzistentný stav nepriateľa a reakciu na zásah.
- Pri výpadku siete sa nesmie lokálne potvrdený výstrel zobraziť ako zásah, kým autorita nepotvrdí výsledok.
- Otestovať oneskorenie, stratu paketov a rozdielne FPS oboch zariadení.

## 9. Poradie prototypovania

1. **Dotykový sandbox bez nepriateľov:** joystick, kamera a súčasné viacprstové ovládanie.
2. **Jeden pomalý tréningový nepriateľ:** pohyb, cieľ, útok, zásah a úskok.
3. **Mara:** luk, mierenie, výstrel a zásah terča.
4. **Adam:** ľahký/silný útok a úskok; až potom skúšať blok/parry.
5. **Kamera a asistencia:** testovať pri jednom a viacerých nepriateľoch.
6. **HUD a kontextové tlačidlá:** odstrániť zbytočné prvky a overiť čitateľnosť.
7. **CO-OP:** zopakovať boj na dvoch skutočných zariadeniach.
8. **Profilovanie:** testovať slabší, stredný a výkonnejší Android telefón.

Nepridávať ďalšie bojové schopnosti, kým základné dotykové ovládanie nie je pohodlné.

## 10. Testovacie scenáre a kritériá prijatia

- Pohybovať sa joystickom a súčasne otáčať kamerou.
- Počas pohybu vykonať útok a úskok bez pustenia joysticku.
- Mieriť lukom a upravovať kameru viacerými prstami.
- Zrušiť mierenie bez výstrelu.
- Otestovať rýchle ťuknutia, dlhé podržanie a prerušenie dotyku.
- Otestovať okraje obrazovky, výrez displeja, zmenu orientácie a návrat z pozadia.
- Otestovať ľavácke rozloženie a zmenu veľkosti tlačidiel.
- Otestovať pri nízkom FPS a pri sieťovom oneskorení.
- Otestovať s dvoma hráčmi, keď obaja útočia na rovnakého nepriateľa.

Prijatie vyžaduje:
- žiadne nechcené útoky alebo výstrely;
- žiadne stratené vstupy pri bežnom viacprstovom ovládaní;
- kamera nepreberá kontrolu hráčovi;
- všetky akcie sú dosiahnuteľné bez neprirodzeného prehmatávania;
- čitateľné zásahy a reakcie nepriateľov;
- stabilné ovládanie na reálnych Android zariadeniach.

## 11. Čo sa nesmie implementovať bez testu

- veľké množstvo malých tlačidiel;
- povinné manuálne mierenie bez alternatívy asistencie;
- automatické kombo, ktoré preberá kontrolu nad postavou;
- automatické útoky na cieľ mimo kamery;
- blok, parry, úskok a špeciálne schopnosti natlačené na jedno nečitateľné tlačidlo;
- kamerové korekcie počas presného mierenia;
- bojové rozhodnutia naviazané na rýchlosť vykresľovania.

## 12. Rozhodnutia pre prvý prototyp

Pre prvý prototyp sa odporúča:
- ľavý joystick + pravá kamera;
- Mara: podržať mierenie, potiahnuť kameru, ťuknúť výstrel;
- Adam: ťuknúť ľahký útok, podržať/aktivovať silný útok, samostatný úskok;
- jemná asistencia zameriavania ako predvolená;
- blok/parry až po overení základného ovládania;
- najviac tri hlavné bojové tlačidlá na obrazovke.

Tieto nastavenia sú počiatočným prototypom, nie nezmeniteľným finálnym rozhraním. Rozhodne testovanie na skutočných hráčoch a telefónoch.


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

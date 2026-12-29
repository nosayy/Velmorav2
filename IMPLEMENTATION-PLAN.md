> **LEGACY / PROTOTYPE REFERENCE — NOT CURRENT PRODUCT SCOPE.** This file records earlier catacomb-only design or prototype details. Preserve useful facts, but do not let its scope restrictions override VELMORA V2 open-world direction. Current orientation: `AGENTS.md`, `PROJECT_STATUS.md`, `DECISIONS_LOG.md`, `MASTER-PLAN-WORKING-DRAFT.md`. GPT-6.3 should consult `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and read this file only when extracting relevant prototype facts.

# VELMORA · Rozšírenie za Sovou

## Východisko a hranice

Vstup pri vodopáde, brod, schody, astronomická pečať a rytmus vĺn zostávajú zachované. Oko zdvihne reliéf. V Sieni lúčov hráč presmeruje lúč cez ľavé a pravé zrkadlo a vloží Oko do kruhu. Dnešný posledný uložený stav je `lit`. Miesto pre pokračovanie je za zlatým kruhom. Všetky bloky A až D sú návrhy. Súradnice určujú pracovný rozsah v metroch, ich presnú polohu rozhodne test v Jolt.

## Topológia a tok hráča

V každej novej časti má byť cieľ viditeľný predtým, ako hráč pochopí prístup. Odbočky dávajú novú informáciu, skratku alebo výbavu. Prvá návšteva nevyžaduje návrat až k vodopádu.

| Uzol | Poloha a mierka | Príchod | Výhľad a výstupy |
|---|---|---|---|
| Sieň lúčov | z −43 až −60, podlaha y 1,65 | chodba pod Sovou | zapálený kruh označí západný odtok |
| Zberná nádrž | z −63 až −101, šírka 22 m, tri úrovne | kamenný prepad naľavo od kruhu | cez mrežu vidno koleso, dole je servisný kanál, hore most |
| Šachta zvonov | západná vetva x −13 až −39, prevýšenie 14 m | suchý servisný kanál | svetlo na protizávaží ukáže cieľ, rebrík sa spúšťa späť na most |
| Strážnica | východná vetva x 12 až 45, dve súbežné trasy | most po vyzdvihnutí závažia | krytá ochodza nad dvorom a hlučný spodný brod |
| Klenba prílivu | z −105 až −150, horný balkón a dolná strojovňa | dvere so znakom zvona | dve únikové vetvy sa spoja na balkóne nad Sovou |

## A · Zberná nádrž a prvá slučka

1. **Vstup.** Pri stave `lit` odsunúť západný diel steny. Pridať nepravidelnú galériu s mokrými stopami smerujúcimi k nádrži. Pred vložením Oka ju fyzicky uzatvára ten istý kamenný diel. Uložený stav `lit` musí otvoriť cestu aj bez nového opakovania zrkadiel.
2. **Priestor.** Prvá vyhliadka ukáže zaseknuté koleso pod vodou, modrý prítok a hrdzavý odtok. Zhora je prístupná páka odtoku. Nízka voda sprístupní koleso a servisnú šachtu. Vysoká voda nadvihne plavák s lávkou. Bočná nika ukrýva reliéf, ktorý vysvetlí poradie znakov.
3. **Pravidlo.** Páka zmení cieľovú hladinu. Hráč pri nízkej vode uvoľní západku kolesa, potom z hornej plošiny napustí nádrž a prejde po zaistenej lávke. Koleso sa môže zaistiť len raz. Predčasné napustenie dovolí opätovné vypustenie. Návrat zabezpečia schody nezávislé od vody.
4. **Technika.** Samostatné moduly `reservoir.js` pre terén a `sluice.js` pre stav. Rozšíriť `water.js` o vlastnú ohraničenú hladinu. Jedno číslo v metroch riadi hladinu, brodenie, penu, značky vlhkosti a výšku plaváka. Statickú bránu posúvať cez Jolt, pre nosnú lávku použiť kinematické teleso s prenosom pohybu. Pri zakliesnení hráča mechanizmus zastaviť a vrátiť do bezpečnej polohy.
5. **Overenie.** Skúsiť obe poradia, prepnúť páku počas pohybu, stáť na lávke, skúsiť prejsť popri stene, spadnúť do kanála a načítať hru pri oboch hladinách. Nikdy neobnovovať hráča vo vode bez voľného výstupu.

Prvý samostatný commit bloku A má obsahovať otvoriteľný odtok, vyhliadku, cestu po obvode a návrat do siene. Ďalší pridá pohyblivú vodu a lávku až po kontrole kolízií.

## B · Šachta zvonov a vertikálny pohyb

- Najskôr jedna nízka rímsa nad bezpečným dnom, potom dve rímsy okolo oblúka, až potom preskok ku kyvadlu. Ošúchaná hrana, stopy po rukách a prach označia použiteľné miesta. Hore čaká uvoľnenie závažia, ktoré otvorí most a spustí rebrík.
- V `ledge-query.js` overiť smer pohybu, čelnú stenu, hornú plochu, sklon a miesto pre kapsulu nad hranou. Použiť lúče a test objemu Jolt. Žiadne zachytenie za chrbtom, cez strop ani za tenkú dekoráciu.
- V `traversal.js` doplniť prechody skok → zachytenie → vis → ručkovanie → výšvih alebo pustenie. Joystick volí smer, A vytiahne postavu alebo vykoná preskok, B ju pustí. Pri nepriechodnom vrchu ostane visieť.
- Pre oba rigy vytvoriť klipy zachytenia, prehmatov a výšvihu. Otestovať kontakt rúk, plynulé dosadnutie topánok, natočenie kamery pri strope a prerušenie animácie. Skúsiť chybný skok a návrat po spustenom rebríku. Uložiť iba stabilné miesta mimo visu.

## C · Strážnica a voľba konfliktu

- Prvý strážca dohliada na páku brány. Trasa vedie od ohniska cez brod k zdviháku. Hráč zhora najprv vidí celý cyklus. Horná cesta umožní prechod bez zásahu, odbočka odmení prieskum lukom a šípmi.
- `sentinel.js` riadi hliadku, podozrenie, pátranie, výstrahu, útok, zotavenie a návrat. Kužeľ videnia potvrdiť lúčom Jolt. Kroky prenášajú hluk podľa povrchu, rýchlosti a prikrčenia. Po strate výhľadu vyšetrovať posledný známy bod. Kovový zvon slúži na odlákanie.
- A pri podržaní napne luk, potiahnutie upraví mieru a uvoľnenie vystrelí. B pri mierení zruší výstrel, pri útoku uhne, inak zostane drep. Prednosť interakcie pri páke oznámi ikona. Šíp musí naraziť do krytu aj pri nízkej snímkovej frekvencii.
- Prvý útok ohlási pohyb ramena a zvuk. Zásah je aktívny len v označenej časti klipu. Otestovať úskok pred aj počas zásahu, zablokovanie stĺpom, nulovú muníciu, návrat po smrti a pacifistický priechod. Uložiť otvorenú bránu a stav výbavy bez duplikácie.

## D · Klenba prílivu a návrat

- Na balkóne vidno zatopený prevod, svetelnú štrbinu a únikovú lávku. Hráč vypustí vodu, v spodnej časti zaistí protizávažie, zhora presmeruje lúč a opäť napustí priestor. Každé správne rozhodnutie zmení polohu mechanizmu a otvorí ďalšiu viditeľnú cestu.
- Po získaní jadra sa otvorí výtok. Bezpečné schody vedú dlhšou obchádzkou, krátka trasa vyžaduje preskok a ručkovanie. Pád obnoví začiatok úniku. Po úteku sa otvorí balkón nad Sovou s priamym návratom do rozsvietenej siene. Nepovinné nálezy zostanú dostupné.
- Testovať obe vetvy, zlyhanie pred posledným skokom, obnovenie po opustení aplikácie a návrat po získaní odmeny. Časový limit stanoviť až po meraní skutočných prejdení.

## Stav sveta a kontrola kvality

- Zachovať kľúče `velmora.eclipse.<pozícia>.<postava>`. Pri rozšírení zaviesť verziu schémy a čítanie pôvodného `open`, súradníc a stavov `owl`, `gallery`, `lit`. Nové údaje majú obsahovať stabilný identifikátor kontrolného bodu, stav západky, cieľovú hladinu, závažie, otvorené skratky, zber a výbavu.
- Najprv obnoviť fyzické mechanizmy, potom postavu na bezpečnej podlahe. Po prerušení pohybu načítať posledný dokončený stav. Pri chybe úložiska ochrániť predošlý zápis a upozorniť hráča.
- Na ohyboch chodieb vypínať vzdialené svetlá, odrazy a vykresľovanie zakrytých miestností. Susedný priestor pripraviť ešte pred otvorením. Skontrolovať návrat bez čiernej medzery a počet geometrií po desiatich prechodoch.
- Každý blok preveriť za obe postavy, s prázdnou aj staršou pozíciou, cez pauzu a obnovenie stránky. Testovať nízky a vysoký profil, výšku i šírku. Na fyzickom Androide odmerať čas snímky, pamäť a zahrievanie počas súvislého hrania. Cieľ 60 FPS zodpovedá 16,7 ms na snímku.

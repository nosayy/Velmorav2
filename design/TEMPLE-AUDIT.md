# VELMORA • audit a návrh novej kampane
28. december 2026 • základ f87516b, opravené CI e6ecacf, rozpracovaný pohyb 058.
Rozsah tejto dodávky je audit a prvý vizuálny celok. Pôvodná expedícia aj test A–H ostávajú hrateľné so svojimi uloženými pozíciami. Nový príbeh má vlastnú postupnosť a nebude označovať staré sektory za štyri kapitoly.

## Fáza 1 • kontrolný bod
1. Dokončené. tools/source-audit.py overil relatívne odkazy 71 modulov dostupných z bootstrapu v pracovnom strome 058 pred pridaním chrámu. Porovnanie zdrojov s testami a pozorovaniami z tábora a brodu je nižšie. Odhalený neplatný YAML v riadku 32 vyriešil samostatný commit e6ecacf. CI 52298794103 úspešné.
2. Kritika. Hranaté objekty, neúplné animácie a medzery kampane ostávajú v starej hre. Audit ich eviduje, vizuálne prijatie starých scén neprebehlo. Výsledky vyhľadávania v kóde sú počty zápisov vrátane importov a definícií. O počte objektov na obrazovke rozhoduje aj inštancovanie a viditeľnosť.
3. Stabilita. 242 kontrol Node a obe lokálne sady v Chromiu prešli s oboma postavami vrátane Jolt, kamery a obnovy. Pôvodné snímky 057 zo softvérového WebGL ukázali 143 volaní v tábore a 63 pri brode. Ide o jednotlivé pohľady. Telefón a pripojenie dvoch klientov neoverené.
4. Výstup auditu postačuje na samostatnú scénu fázy 2. Pôvodné scény ostávajú mimo vizuálneho schválenia. Bez súhlasu s výsledkom fázy 2 sa nevydáva nová kampaň.

## Diagnóza podľa systémov
- index.html a core/bootstrap.js vyberajú podľa chapter=station dve rôzne vetvy sveta. Bootstrap mieša inicializáciu, UI, lokálne pravidlá, sieť a simuláciu. Číslo 057 prepisoval v teste text 054. Cache parametre importov sa líšia. Zmeny scény izolovať od stavu misií. Koreňové staré skripty nepatria do aktívneho grafu.
- BoxGeometry má 29 výskytov, z toho 12 v world/entities, 10 v game/field-bow, 5 v player/animation a 2 v world/slice-art. makeScaledBox sa vyskytuje 90-krát, z toho 36 na píle, 28 v first-slice, 10 v chapter-end, 9 v gorge, 3 v quarry a 4 v slice-art. makeTiledBox má ďalších 15 výskytov. Najviac vidno hranatý batoh, siluety NPC, opakované steny a nosníky. Zaoblenie kresby textúrou nezmení obrys ani tieň. addStaticBox má 17 výskytov vrátane definície. Neviditeľné kolízne telá sa musia posudzovať oddelene.
- world/terrain.js vyhladzuje pásy pozdĺž osí spojníc, terrain-mesh vzorkuje mriežku po 2 m. Nízka variácia sklonu, pravidelné kamene, rovný okraj valcového podkladu ohňa a opakované poschodia vetiev v firs prezrádzajú generátor. Maskovanie kocky kameňmi pri ford_support nezmenilo jej kolíziu. Nové skalné siete majú rovnaký zdroj trojuholníkov pre Jolt aj obraz.
- render/assets, world/slice-art a terrain-mesh už používajú PBR aj lokálne textúry. 50 výskytov MeshStandardMaterial nezaručuje UV mierku, normály ani drsnosť. 12 MeshBasicMaterial zahŕňa aj oprávnené svetelné efekty. Skontrolovať najmä uniformné farby výstroja, ostré prechody medzi povrchmi, malú variáciu dlaždíc, úsporný profil bez časti importovaných modelov a prienik pohyblivých objektov cez vodu. Staré vodné pásy nedokazujú lom ani plávanie.
- render/renderer už používa ACES a PCFSoft. Software GL vypína dynamické tiene. render/budget stanovuje na High 120 volaní a 200 000 trojuholníkov, na Low 80 a 100 000. Čas JavaScriptu nie je čas GPU. Pri priehľadných vrstvách sledovať aj prekrývanie pixelov a počet prechodov.
- player/animation-audit pre testovací výber šiestich klipov klasifikuje 27 stavov, z toho 6 priamych, 10 náhradných a 11 bez úplného pokrytia. Toto je test matice, nie inventár každého GLB. Šprint zrýchľuje chôdzu a výstup využíva pracovnú pózu. Samostatne overiť plazenie, dopad a kotúľ, rebrík, plávanie, vypustenie šípu, úder, krytie, zásah, zranenie a obe NPC. Podrep 058 používa dvojčlánkovú IK nad pôvodnou pózou. Test výšky kostí nezaručuje kontakt na každom svahu. Chýba viazanie rúk na rekvizity, dynamika vlasov, látky a popruhov.
- player/controller, traversal, rope-traversal, physics/queries a sweeps pokrývajú kapsulu, nízky prechod, označenú rímsu, výstup, trasu lana a prekážky kamery. Chýba kontinuálne rúčkovanie, voľba úchytov na skalách, kyvadlo, rovnováha, šmyk, ponor a kyslík. Pohyb sa musí potvrdiť pred spustením nevratnej časti animácie. Overiť aj dotyk pri prerušení, skoku, nízkom strope a strate fokusu. Zachovať router, jeden joystick a dva kontextové sloty.
- game/mission-graph má 11 uzlov od rádia po výstup. quests a first-slice-progress sú dve schémy postupu. Neriešia chrámovú kampaň. Znovu využiť výpočet prietoku, most, varovanie pred zosuvom, stráže a alternatívne cesty. Chýbajú zapáliteľné koše a prekážky, väzba plávania na vodu, reťaz zrkadiel, presun závaží na dlaždice, časovaná brána, ostne, čepele, prepadávanie, boss, útek s rozpadom sveta a titulky. Melee je časovaná kontrola dosahu. Luk má gravitáciu aj kontakt s Jolt, chýba dotyková asistencia a súvislý pohyb tetivy v rukách. Stráž počuje a vidí, no systematicky nevyberá kryt.
- audio/engine rozlišuje podrep a tvrdé pristátie. Doplniť materiálovú identitu povrchu, vodné a chrámové zvuky a hudobné prechody. UI potrebuje voľbu nových kapitol, smer cieľa, kyslík a obrazovku artefaktu. save/store musí oddeľovať schémy. Replication a transport nedokazujú synchronizáciu nových hádaniek. Nevystaviť testovacie prílohy ako nové verejné herné aktíva.

## Modulárne rozhrania
Nová cesta z menu otvorí temple.html. Podkladové moduly majú názvy v src/temple/.
- main.js vlastní životnosť WebGL, kameru, načítanie, čas, profil a vstup pre pozorovanie scény.
- surfaces.js zostavuje lokálne sady PBR a generované mapy. sanctuary.js skladá architektúru, terén a kolízne siete. tools/carve.py v Blenderi vyrába reliéf pre public/assets/temple.
- grove.js vytvára dávky vegetácie a vietor. atmosphere.js riadi svetlo, hmlu, prach, ohne a lúče. water.js počíta hladinu a odraz. world.js zdieľa Jolt PhysicsWorld zo src/physics, bez druhej autority.
- tests/temple-browser.cjs overuje načítanie, snímky, pohyb kamery a fyzické dotazy. Chyby kompilácie shaderov sú zlyhanie.

Návrh ďalších rozhraní podľa požadovaného poradia, oddelený od implementovaných súborov.
- F3. player/motion-graph.js prijíma fyzicky potvrdený pohyb a kontakty. player/grip.js, pendulum.js a swim.js dodávajú ciele úchopov, dĺžku lana, hĺbku a kyslík. Kamera, Smart Controls a telo čítajú rovnaký stav pri pevnom kroku.
- F4. game/temple-devices.js rieši vstupy, zrkadlá a príčiny otvorenia. game/temple-hazards.js oddeľuje varovanie, zásah a návrat. game/sentinel.js rozširuje existujúce vnímanie o kryty a fázy strážcu. Každý efekt nesie stabilné ID, zdroj, čas a vlastníka.
- F5. campaign/chapters.js a samostatné jungle.js, catacombs.js, gears.js, escape.js používajú graf podmienok. Za bránou sa odomkne prístup ku košom, vodný mechanizmus sprístupní súkolie, lúč a závažie odistia komnatu. Artefakt spustí strážcu a útek. Obnova z bezpečného bodu nesmie znásobiť korisť ani aktivovať pascu pod hráčom.
- F6. save/temple-save.js má vlastný kľúč a verziu, kontroluje kapitolu, bezpečný bod, stav zariadení, relikvie a výbavu. ui/temple-hud.js a audio/temple-mix.js počúvajú zmeny stavu. Pri prechode zlikvidovať zdroje, otestovať reštarty, dotyk, rozlíšenia a dlhý priechod na fyzickom Androide.

## Fáza 2 • kontrolný bod prvej scény 058

1. **Dokončený celok.** Brána zatmenia je scéna WebGL dostupná z hlavného menu a cez temple.html. Potiahnutie mení pohľad, tlačidlá a koliesko menia vzdialenosť. Pôvodný reliéf z Blenderu má štyri povrchy. Statická geometria sa zlučuje podľa materiálu vrátane vrstvených skál, zvetraných stupňov, stĺpov a oblúka. Jolt dostáva ich trojuholníky. Lokálne mapy farby, normál a drsnosti dopĺňa procedurálna patina a kresba lístkov. Listy reagujú na vietor. Hladina používa zrkadlovú kameru, vlny, odhad hĺbky z funkcie dna, lom k textúre dna, kaustiku a penu pri brehu a schodoch. ACES, hmla, lúče, prach, iskry, pulzujúce ohne a mäkký tieň slnka pôsobia súčasne.
2. **Kritika.** Nová scéna nevytvára kvádre. Pri priblížení sa opakuje vzor papradí, pri niektorých pohľadoch sa listy prekrývajú so skalou. Tiene statického sveta sú uložené v mape. Odraz sa obnovuje po zmene pohľadu alebo veľkosti, pri státí nezachytáva zmenu ohňa. Lúče sú priesvitné vrstvy, žiara je lokálna. Chýba objemová výšková hmla, celoplošný bloom, kvapky a overenie ďalších typov prostredí. Reliéf nemá zapojenú hádanku. Brána nemá hrateľnú postavu.
3. **Kontrola.** Chromium so softvérovým WebGL, snímky 1152 × 648 a 412 × 850, samostatné behy High a Low. Obe sady zasiahli stupne vo výškach 0,523 a 1,943 m, stred reliéfu na z = −1,040 m a dno na y = −1,040 m. Test nepreukazuje priechodnosť kapsulou. Po zmene pohľadu zostalo 15 geometrií a 14 textúr podľa renderer.info. Toto krátke meranie neoveruje dlhodobú pamäť ani čas snímky fyzického telefónu.

| Práca vykresľovača | Volania | Trojuholníky High | Trojuholníky Low |
| --- | ---: | ---: | ---: |
| Príprava tieňa a odrazu pred zobrazením | 33 | 120 834 | 87 928 |
| Prvý obraz s pripraveným odrazom | 27 | 76 958 | 49 828 |
| Pohyb kamery vrátane odrazu | 51 | 148 660 | 98 240 |

4. **Pripravenosť.** Vizuálny náhľad je pripravený na prezeranie. Fáza 2 ostáva otvorená. Pred fázou 3 overiť prechody prostredí, rozdiely detailov medzi profilmi, odrazy, okraje vody, tiene pohyblivých objektov a výkon na Androide.

## Fáza 2 • druhý kontrolný bod 059

1. **Dokončený celok.** Prales, Strieborný vodopád, Kamenná klenba a Brána zatmenia sú v jednej scéne. Kamera sleduje rieku, umožňuje meniť smer počas presunu, priblíženie aj otočenie. Voda pokrýva 49 m. Skalná klenba, dno, pobrežie, kmene a veľké korene používajú Jolt. Päť prúdov vodopádu dopĺňajú kvapky, vodná triešť, pena a kruhy na hladine. Vegetácia má ďalší tvar listov, vietor a procedurálne povrchy. Výšková hmla vychádza z optickej hĺbky pozdĺž lúča.
2. **Kritika.** Prúdy sú animované plochy bez simulácie objemu kvapaliny. Priesvitné vrstvy sa v niektorých smeroch prekrývajú. V odraze chýba jemné lístie a časť vzdialenej geometrie. Tieň korún je aproximovaný vzorom osvetlenia. Vzdialené porasty sa môžu pri prechode zmeniť skokovo. Náhľad neobsahuje pohyb postavy, plávanie ani príbehové úlohy.
3. **Kontrola.** V oboch profiloch Jolt našiel podklad v 121 vzorkách predvolenej trasy. Na 120 úsekoch prešiel guľový test aj päť lúčov na úsek. Samostatné lúče zistili strop vo výške približne 4,24 m, pravý breh pri z = 40 a skalnú stenu za vodopádom. Overenie trasy kamery nenahrádza test hráčskej kapsuly.

| Pohľad v Chromiu 1152 × 648 | High, trojuholníky | Low, trojuholníky |
| --- | ---: | ---: |
| Prales po príprave | 120 562 | 71 896 |
| Vodopád vrátane odrazu | 158 228 | 95 052 |
| Klenba vrátane odrazu | 134 558 | 85 756 |
| Brána vrátane odrazu | 108 456 | 65 998 |

4. **Pripravenosť.** Na kontrolu je pripravená spojená trasa. Fáza 2 zostáva otvorená. Ďalšia práca zahŕňa prechody detailov, tiene korún, vplyv pohybu na odrazy a meranie času snímok a pamäte na Androide.

## Fáza 2 • tretí kontrolný bod 060

1. **Dokončený celok.** Brána sa pri vstupe do katakomb dvíha o 7 m a pri návrate klesá. Výtvarný model aj jeho telesá v Jolte sa pohybujú spolu. Kamera pokračuje cez prah do zaplavenej siene so stĺpmi, schodmi, kvapľami, štyrmi ohniskami a originálnym reliéfom sovy. Pribudli pohyblivé plamene, odlesky vody na kameni, priebežná obnova odrazov aj pri zastavenej kamere a postupné zobrazenie vegetácie pri bráne. Voliteľný parameter perf zapína miestne meranie intervalov snímok.
2. **Kritika.** Brána je ovládaná trasou kamery. Chýba hráčska hádanka, ochrana postavy pred privretím aj herné plávanie. Voda používa zjednodušený odraz, plamene sú animované v rovine a prechod vegetácie používa rozptyl pixelov. Zmena detailov pri prepnutí vzdialenej geometrie môže byť viditeľná. Mapa tieňa slnka je statická. Vzhľad a výdrž na fyzickom telefóne zostávajú neoverené.
3. **Kontrola.** V oboch profiloch 201 kontrol podkladu a 200 úsekov s guľovým testom a piatimi lúčmi bez blokovania trasy. Jolt rozlíšil zatvorený a otvorený priechod, zasiahol strop aj sovu. Pri opakovanom prejazde po načítaní celej scény hlásil renderer 46 geometrií a 18 textúr. Prešiel aj samostatný dotykový test s bežiacou animáciou v Chromiu, bez zásahu do časovania a bez chýb konzoly. Výsledky sú krátke merania zo softvérového WebGL.

| Vzorka pri prejazde | High | Low |
| --- | ---: | ---: |
| Najviac trojuholníkov v kontrolovaných snímkach | 159 536 | 95 848 |
| Najviac vykresľovacích volaní | 72 | 70 |
| Trojuholníky v sieni s odrazom | 101 978 | 72 834 |

4. **Pripravenosť.** Na prehliadku je pripravená trasa od pralesa po zatopenú sieň. Fáza 2 zostáva otvorená. Pred ďalšou fázou treba overiť dynamické tiene, kontinuitu detailov a pamäť aj čas snímok na cieľovom Androide.

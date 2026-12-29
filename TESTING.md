# Testovanie — Katakombový runtime

Testy sa sústreďujú na jedinú aktívnu lokalitu: katakomby. Staré testy kampane a expedičných misií treba odstrániť alebo nahradiť po kontrole závislostí.

## Povinné kontroly
1. Hlavný vstup otvorí živé menu pri chrámových schodoch.
2. Nová hra sa začne na brehu pri vodopáde. Otočením kamery o 180° preveriť súvislý útes a potom prejsť brod k pečati.
3. Mara aj Adam sa načítajú bez chyby.
4. Jolt fyzika, podlaha a kolízie fungujú.
5. Pohyb, skok, prikrčenie a kamera fungujú.
6. Pečať a oba ovládacie prvky možno použiť.
7. Brána sa otvorí v správnom stave.
8. Oranžové a modré vlny reagujú na správne akcie.
9. Oko sovy, checkpoint, pauza a opakovanie fungujú.
10. Dotykové ovládanie funguje v landscape režime na Androide.

Pri každom teste uviesť konkrétny príkaz alebo zariadenie, výsledok a otvorené chyby. GitHub Actions success nie je náhradou za reálny Android test.

## Menu a grafické profily

`tests/menu-browser.cjs` overuje živú scénu, dýchanie, päť profilov vrátane rozlíšenia odrazov a tieňov, zmenu orientácie, výber Adama a druhej pozície, potvrdenie prepisu, nastavenia v pauze a návrat do hry. Pri zmene profilu sa meria skutočná konfigurácia renderera. Vyhladzovanie a hustota detailov sa nastavia pri vytvorení scény.

## Cesta za Sovou

`tests/temple-play-browser.cjs` používa lokálny server a Playwright. Spúšťa sa samostatne. Pre Maru a Adama overuje vstup z brehu, zlyhanie na vlnách, návrat, prejdenie vĺn, získanie Oka, otvorený priechod, nesprávnu polohu zrkadla, načítanie po čiastočnom otočení, obe interakcie, vloženie Oka, uzamknuté koleso, kolíziu so zatvoreným stavidlom, otvorenie, prechod na terasu a návrat. Adam obnoví stránku počas zdvíhania. Obe postavy obnovia postup aj na terase. Pre vstup využíva dotykový joystick, v sieni smerové klávesy a dotykové akcie. GitHub Actions spúšťa kratší test po pečať v nízkom a vysokom profile.

Na terase tá istá skúška kontroluje zatvorenú mrežu, zostup dotykovým joystickom, výšku podlahy pri pilieroch, páku, návrat stredným mostom bez zranenia a zachovanie obsahu pozície. Adam prejde svah aj smerom nahor pred otvorením skratky. Opakovanie z pauzy ponechá mrežu otvorenú, obnovenie stránky ju zatvorí a zachová otvorené stavidlo.

## Zelené údolie

- `node tests/survey-checks.mjs` preverí všetkých šesť poradí návštevy troch miest, obnovu príznakov a opakované interakcie.
- `node tests/vale-browser.cjs` používa rovnaký lokálny server na porte 8113 a premenné `CHROMIUM_PATH`, `VELMORA_TEST_DEPS` a voliteľný `CAPTURE_DIR` ako skúška katakomb. Začína v izolovanom prehliadači s pôvodnou pozíciou `terrace`. Mara ide najprv do ruín (nízky profil), Adam do tábora a k veži (vysoký profil). Po načítaní tábora skúša denník, druhú časť, odmenu, rýchlosť behu a návrat k akvaduktu. Spúšťa sa samostatne.

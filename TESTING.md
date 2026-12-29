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

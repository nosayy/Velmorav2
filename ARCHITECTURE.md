# Architektúra VELMORY — katakombový runtime

## Aktuálny vstup
`index.html` presmeruje na `temple.html?hero=mara`. Katakombový runtime v `src/temple/` vlastní scénu, Jolt svet, renderovanie a hernú slučku. Toto je aktuálny herný základ.

## Zodpovednosti
- `src/temple/`: katakombová scéna, prostredie, voda, osvetlenie a herná slučka.
- `src/player/`: zdieľané modely, animácie, pohyb a ovládanie postáv.
- `src/camera/`: kamera.
- `src/input/`: klávesnicové a dotykové vstupy.
- `src/save/`: iba tie nastavenia a ukladanie, ktoré sú nezávislé od starej kampane alebo boli upravené pre katakomby.
- `src/physics/`: Jolt fyzika a kolízie.

## Migračné pravidlá
Pred odstránením modulu vyhľadať všetky importy a dynamické odkazy. Starý bootstrap, world, chapter a quest runtime odstrániť až po odpojení všetkých živých závislostí. Zachovať zdieľané moduly používané katakombami.

## Kvalita
Žiadne tvrdenia o úspešnom nasadení alebo Android výkone bez konkrétneho výsledku testu.

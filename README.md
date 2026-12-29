# VELMORA

**Aktuálny smer: Katakomby.**

VELMORA je 3D dobrodružná hra z pohľadu tretej osoby. Aktuálna verzia sa sústreďuje výhradne na katakomby. Nová hra začína na brehu pri vodopáde. Cesta k Bráne zatmenia vedie cez brod pod skalným oblúkom.

Po získaní Oka sovy cesta pokračuje do **Siene lúčov**. V hlavnom menu aj v pauze sú dostupné nastavenia grafiky vrátane piatich profilov, jasu a zobrazenia FPS. Podrobnosti o pokračovaní sú v [pláne rozšírenia](IMPLEMENTATION-PLAN.md).

## Čo zachovávame
- Katakomby a ich existujúce prostredie.
- Postavy Mara a Adam vrátane modelov, rigov a animácií.
- Jolt fyziku, pohyb, kameru, skok, prikrčenie a dotykové ovládanie.
- Mechaniky katakomb: Bránu zatmenia, pečať, slnečný/mesačný mechanizmus, vodu, vlny a Oko sovy.

## Čo už nie je aktuálny smer
Stará kampaň, tábor, píla, lom, staré expedičné úlohy a starý systém progresie.

## Spustenie
GitHub Pages používa `index.html`, ktorý presmeruje na `temple.html?menu=1`. Priamy vstup do prototypu je `temple.html`.

## Dokumentácia
- [GDD.md](GDD.md) — aktuálny herný dizajn.
- [WORLD.md](WORLD.md) — katakombový svet.
- [CHAPTERS.md](CHAPTERS.md) — aktuálna sekvencia.
- [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md) — poradie implementácie.
- [ROADMAP.md](ROADMAP.md) — plán vývoja.
- [CHARACTERS.md](CHARACTERS.md) — postavy.
- [TESTING.md](TESTING.md) — testovací plán.
- [ARCHITECTURE.md](ARCHITECTURE.md) — technická architektúra.

Dokumenty s dátumom starších auditov sú historické záznamy, nie platný plán novej hry.

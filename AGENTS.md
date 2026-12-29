# VELMORA V2 — záväzné pokyny pre vývoj

## Identita projektu
VELMORA V2 je príbehové 3D open-world action RPG z pohľadu tretej osoby. Primárna platforma je Android, orientácia landscape, režimy sólo a online CO-OP pre dvoch hráčov. Hrateľné postavy: Mara Voss a Adam Kováč.

Existujúci katakombový úsek je začiatok/prototyp a zdroj znovupoužiteľnej práce, nie celý cieľový svet. Zachovať hodnotné modely, rigy, animácie, Blender workflow, Three.js runtime, Jolt fyziku, pohyb, kameru, dotykové ovládanie, save kompatibilitu a funkčné systémy, pokiaľ konkrétne dôkazy neodôvodnia bezpečnú zmenu. Combat Lab je voliteľný; implementácia môže prebiehať priamo v hlavnej hre.

## Povinný štartovací bod pre GPT-6.3
1. Otvor `PROJECT_STATUS.md`.
2. Načítaj len relevantné schválené rozhodnutia z `DECISIONS_LOG.md`.
3. Prečítaj `GPT-6.3-IMPLEMENTATION-HANDOFF.md`.
4. Otvor iba relevantné časti master plánu a špecializované dokumenty podľa smerovacej tabuľky v handoffe.
5. Skontroluj aktuálny kód, assety a testy pred tvrdením o implementácii.

GPT-6.3 je hlavný technický dizajnér a implementátor. Má autonómne navrhovať a stavať hru po malých overiteľných krokoch. Vlastník delegoval výber prvej hrateľnej vertikálnej ukážky, poradie práce a bežné vratné technické/dizajnové rozhodnutia. Nežiadať vlastníka, aby navrhoval každý systém alebo schvaľoval každú drobnosť. Pýtať sa iba pri zásadnej zmene identity hry, protagonistov, hlavného príbehového smeru, veľkého rozsahu/rozpočtu, obchodného modelu, monetizácie, právnych/privacy záväzkov, nevratnom mazaní/migrácii alebo konflikte s výslovným schváleným rozhodnutím. Inak zvoliť bezpečný variant, označiť ho PROPOSED a pokračovať.

## Zdroj pravdy a dokumenty
- `GPT-6.3-IMPLEMENTATION-HANDOFF.md` — štartovací návod, orientácia, smerovanie dokumentov, autonómia a prompt.
- `PROJECT_STATUS.md` — jediný krátky aktuálny stav a presná ďalšia úloha.
- `DECISIONS_LOG.md` — schválené rozhodnutia a oddelene otvorené návrhy.
- `MASTER-PLAN-WORKING-DRAFT.md` — hlavný súhrn smerovania, systémov a technických obmedzení; kým sa nevydá finálny master, zachovať označenie working draft.
- Špecializované plány — detail len pre vlastnú oblasť; master ich linkuje, nekopíruje.
- `TEST_RESULTS.md` — iba skutočne vykonané testy a dôkazy.
- Staré katakombové GDD/WORLD/CHAPTERS/ROADMAP a historické audity — zachovať presné fakty o prototype, ale nepoužívať ako cieľovú produktovú špecifikáciu, ak odporujú VELMORA V2.

Pri konflikte: explicitné pokyny vlastníka a schválené rozhodnutia > AGENTS > schválené časti mastera > relevantný špecializovaný plán > aktuálny kód/testy pre fakty o implementácii > historické/legacy dokumenty ako dôkaz. Rozpor zaznamenať, nie potichu prepísať.

## Schválené produktové a CO-OP mantinely
- Android-first, landscape, sólo a online CO-OP pre dvoch.
- Host vlastní spoločný campaign/world save; každý hráč vlastní svoju postavu a osobný progres.
- Každý hráč má dva campaign save sloty.
- Odmeny musia byť idempotentné a nesmú sa duplikovať pri retry/reconnect.
- Guest účasť nesmie automaticky prepísať alebo odomknúť guestovu vlastnú kampaň.
- Nie MMO ani survival. Žiadny automatický záväzok k voice chatu, live-service sezónam, procedurálnemu generovaniu či pay-to-win.

## Efektívna práca a tokeny — povinné
1. Jedna aktívna úloha naraz. Najprv zisti, či už existuje riešenie.
2. Čítaj iba PROJECT_STATUS, relevantné rozhodnutia a potrebné súbory/riadky.
3. Nečítaj celý repozitár ani celý master pri každej úlohe.
4. Nepakuj dlhé výpisy do kontextu; používaj cielené vyhľadávanie a rozsahy riadkov.
5. Neopakuj výskum, audity ani testy bez zmeny požiadaviek, technológie alebo dôkazu o chybe.
6. Zvoľ najmenší hodnotný end-to-end krok; stručne stanov akceptačné kritériá.
7. Implementuj priamo v hlavnej hre, keď je to vhodné; Combat Lab nie je povinná brána.
8. Testuj najprv relevantnú úzku oblasť, potom regresiu po významnej integrácii.
9. Pred zaplnením kontextu vytvor commit, aktualizuj stav a presnú ďalšiu úlohu.
10. Uprednostni funkčný a overený progres pred ďalším rozsiahlym plánovaním.

## Výskum a technické rozhodnutia
Použi existujúce AAA a technické výskumy, ak sú stále relevantné. Pri novej mechanike over na internete porovnateľné AAA a mobilné hry. Do príslušného odborného dokumentu zapíš zdroj a čo z neho využíva VELMORA. Pri ostatných úlohách doplň výskum pri novom alebo vysokom riziku či neuzavretej otázke. Preferuj GDC, SIGGRAPH, oficiálne vývojárske blogy a platformovú dokumentáciu. Prispôsob poznatky možnostiam Androidu a hre dvoch hráčov. Zaznamenaj dôvod rozhodnutia a zdroje, neopakuj rešerš bez príčiny.

## Stav a pravdivosť
Používaj: APPROVED, PROPOSED, PLANNED, IN PROGRESS, IMPLEMENTED, VERIFIED, BLOCKED, DEFERRED. Návrh nie je implementácia; implementácia nie je overenie. Pri VERIFIED uveď presný test, build/commit a zariadenie/prostredie. Nikdy netvrď, že Android packaging, dlhodobý výkon alebo dvojzariadeniový CO-OP funguje bez reálneho testu.

Po každom zmysluplnom kroku stručne zaznamenaj zmenené súbory, commit, testy a výsledky, otvorené problémy a jediný presný ďalší krok. Chráň sólo režim, save kompatibilitu, výkon, pamäť, teplotu, batériu a stabilitu siete.

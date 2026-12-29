> **LEGACY / PROTOTYPE REFERENCE — NOT CURRENT PRODUCT SCOPE.** This file records earlier catacomb-only design or prototype details. Preserve useful facts, but do not let its scope restrictions override VELMORA V2 open-world direction. Current orientation: `AGENTS.md`, `PROJECT_STATUS.md`, `DECISIONS_LOG.md`, `MASTER-PLAN-WORKING-DRAFT.md`. GPT-6.3 should consult `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and read this file only when extracting relevant prototype facts.

# VELMORA · Ďalší smer vývoja

## Aktuálny svet

Vodopád → brod → Brána zatmenia → vlny → Oko sovy → Sieň lúčov.

Zachovať funkčný úsek od brehu po artefakt. Za Sovou má hráč meniť stav celého podzemia. Po rozsvietení siene je dnes dostupný návrat po rovnakej trase a obnovenie pozície. Ďalšie vetvy sú návrh.

## Poradie ďalších hrateľných rozšírení

| Blok | Čo pribudne za sieňou | Čo sa zmení v už navštívenom priestore | Podmienka dokončenia |
|---|---|---|---|
| A · Zberná nádrž | Dve výšky vody, bočná galéria, prepadový ventil | Pod schodmi siene sa objaví suchá odbočka | Hráč vypustí nádrž, vráti sa a načíta oba stavy |
| B · Šachta zvonov | Zachytenie rímsy, ručkovanie, vytiahnutie, protizávažie | Spustený rebrík spojí balkón s nádržou | Celý výstup a bezpečný zostup za obe postavy |
| C · Strážnica | Prvý protivník, rozptýlenie, luk a úskok | Hliadka môže reagovať na hluk z nádrže | Úsek sa dá prejsť potichu aj bojom |
| D · Klenba prílivu | Spojená vodná a svetelná hádanka, únik po dvoch trasách | Otvorí sa spätný priechod na balkón nad Sovou | Útek, návrat, zber a obnovenie po dokončení |

Podrobnosti sú v [implementačnom pláne](IMPLEMENTATION-PLAN.md). Každý blok má priniesť priechodnú časť sveta, jednu novú schopnosť alebo pravidlo a trvalý výsledok. Čas hrania meriame pri prvom priechode. Dĺžku nevytvárame čakaním, opakovaním rovnakej úlohy ani spomalením postavy.

## Pravidlá

- Zachovať Jolt, Maru, Adama, plynulú kameru, jeden joystick a najviac dve kontextové akcie.
- Staré regióny a úlohy expedície zostávajú mimo tejto hry.
- Vizuálne oddeliť hlavný smer, voliteľné odbočky a cestu späť. Každú uzáveru musí vysvetliť viditeľná geometria.
- Pred ďalším blokom skontrolovať funkčnosť predchádzajúceho, aktualizovať stav, uložiť commit a overiť CI a Pages.

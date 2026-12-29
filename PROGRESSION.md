> **GPT-6.3 scope note:** This file records existing catacomb prototype save/checkpoint behaviour and compatibility facts only. It is not the full target campaign/co-op save specification. For approved target ownership rules see `DECISIONS_LOG.md` and the master plan; read `GPT-6.3-IMPLEMENTATION-HANDOFF.md` before implementation. Preserve existing keys until migration is tested.

# Postup a uloženie hry

Počas jednej výpravy sa hráč presúva medzi vodopádom, bránou, Sovou a Sieňou lúčov bez výberu regiónu. Položka **Pokračovať** používa zvolenú postavu a jednu z dvoch pozícií. Každá dvojica má vlastný kľúč `velmora.eclipse.<pozícia>.<postava>`. Nová hra pri obsadenej pozícii vyžaduje potvrdenie prepisu.

| Stav | Čo ho aktivuje | Obnova |
|---|---|---|
| Bez pozície | Nová hra | Suchý breh pri vodopáde |
| Súradnice za bránou | Prechod cez otvorenú pečať | Poloha pri prvom uzemnení za z = −5 a otvorená brána |
| `owl` | Získanie Oka | Suchá plošina pred otvorenou Sovou, vlny sú neaktívne |
| `gallery` | Vstup na podlahu siene | Začiatok siene a posledná poloha oboch zrkadiel |
| `lit` | Vloženie Oka | Rozsvietený kruh, postava pred ním, otvorená cesta späť |

Staré uloženie `open` sa číta ako otvorená brána. Pri rozpracovanej hádanke sa ukladajú oba smery aj po nesprávnom otočení. Obnova začína na bezpečnej podlahe a obnovuje konečnú polohu pohyblivých dverí. Pri zablokovanom úložisku funguje návrat z pauzy len počas otvorenej hry.

Nasledujúci navrhovaný stav je otvorený odtok do nádrže. Podmienka musí akceptovať aj už existujúcu pozíciu `lit`.

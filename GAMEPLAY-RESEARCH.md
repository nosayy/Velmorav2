# Comparative gameplay research — 2026-12-27
Desk research, not hands-on testing. Original VELMORA design only; no copying assets, characters or level layouts.
## Tomb Raider (2013)
Sources: https://gameinformer.com/games/tomb_raider/b/ps3/archive/2013/02/25/tomb-raider-review ; https://www.pcgamer.com/tomb-raider-review/ ; https://www.cgmagonline.com/review/game/tomb-raider
Reviews describe larger encounter spaces, stealth and combat alternatives, optional environmental puzzles, camps and equipment-gated exploration. PC Gamer criticizes linearity and shallow depth. VELMORA proposal: connected locations with readable landmarks, alternate approaches, reusable rope, optional evidence rooms and shortcuts; avoid forced fights, repetitive scripted prompts and empty travel.
## Oceanhorn 2
Sources: https://twinfinite.net/features/oceanhorn-2-interview/ ; https://www.nintendoworldreport.com/review/55343/oceanhorn-2-knights-of-the-lost-realm-switch-review ; https://bigbossbattle.com/oceanhorn-2-review/
Developer interview describes observation, clues and companion-assisted puzzles. Reviews describe staged exploration and tool progression, but criticize combat input latency and targeting. VELMORA proposal: teach tools safely, reuse in changed contexts, readable enemy telegraphs, immediate defense, optional exploration; no inventory switching during urgent defense.
## Guardian of Light
Sources: https://www.pocketgamer.com/lara-croft-and-the-guardian-of-light/review/ ; https://www.theguardian.com/technology/gamesblog/2011/jan/14/lara-croft-guardian-light-ipad-review ; https://www.videogamer.com/reviews/20101001094956-lara-croft-and-the-guardian-of-light-review/
Reviews describe physical environmental puzzles, distinct solo/co-op solutions and mobile control precision issues (older iPad version). VELMORA proposal: equivalent protagonists, rope assistance, rescue teamwork, movable objects, solo alternative for every mandatory task; preserve two contextual slots and test touch accuracy.
## Design rules for chapter redesign
Teach, practice, combine each mechanic in distinct situations. Every location must offer a decision, discovery or physical challenge. Alternate tension and recovery. No artificial timers or slowed movement to meet 45 minutes. Measure first-time play separately from deterministic QA. Research is preliminary; mobile Tomb Raider port-specific controls and hands-on comparison remain unverified. Next: CHAPTER-01-REDESIGN.md and IMPLEMENTATION-PLAN.md, with actual map geometry, encounters, story dependencies, solo/co-op acceptance and performance budgets. No gameplay changes authorized by this document.

## 2026-12-27 · Traversal integration
[Stella's Tomb Raider 2013 controls](https://ns2.tombraiders.net/stella/walks/controls/TR9controls.html) and the existing mobile comparisons above informed the manual jump and contextual climb/drop decision. Keep the two existing action slots. Signal usable edges with a painted stripe and preserve the route through the ford for players who prefer to avoid climbing. The low windfall uses the existing designated passage rule. No new input scheme or external art.

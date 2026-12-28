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

## 2026-12-27 · NPCs and sawmill
Reuse the documented stealth/alternative-route lessons from Tomb Raider 2013 and co-op puzzle research above. The sawmill has a guarded office and an exterior evidence cache; either can advance the same mission. Visible cover and reduced crouch detection let the player avoid confrontation. Investigate noise and last observed position, expire pursuit outside the encounter and avoid mandatory kills. This first iteration deliberately leaves attacks/capture for the planned defense block.
Physics implementation checked against Jolt's CharacterVirtualSettings reference (https://jrouwe.github.io/JoltPhysicsDocs/5.6.0/class_character_virtual_settings.html) and the actual installed pinned 0.29.0 bindings. Use independent engine-managed inner bodies; the CharacterVsCharacterCollisionSimple constructor is unavailable in those bindings. No new external assets.

## 2026-12-27 · Optional close-range defense
Build on the earlier Tomb Raider stealth/cover alternatives and Oceanhorn 2 input-latency findings; see the linked reviews and COMBAT.md's existing encounter research. Original design: do not ask mobile players to search inventory or add a permanent combat button. Show one impending attack at a time, allow contextual deflection or physical retreat, and recheck actual distance and obstruction on impact. The numbers are tuning candidates, not player-validated difficulty. The deflect is a temporary stagger rather than a kill or tutorial gate; a complete dodge animation remains deferred to coordinated protagonist work. Authored obstacle planning margins are guidance only; Jolt remains collision authority. No new external art.

## 2026-12-27 · Rope and quarry traversal
Apply the existing Tomb Raider traversal-control reference and Guardian of Light alternate physical-route research above: recognizable edges, reachable fixed anchors, meaningful alternate choices, immediate reversible control without a permanent rope button. VELMORA's original implementation uses a visible fixed rope and up/down stick input, contextual release only on supported landings, and a separate ridge ascent/descent route. The three cut heights were adjusted after a real browser test showed 2.2 m cuts were outside the existing ledge grab timing window; 3 m cuts use the already validated manual jump/mantle rather than changing protagonist movement. A taut authored rope path is intentionally not a flexible-load or swing simulation. No external assets or changes to reserved rig/animation.

## 2026-12-28 · Bridge mechanism and crossing
Reuse earlier Guardian of Light physical alternate puzzle research and Tomb Raider traversal/physical environmental puzzle findings, along with PUZZLES.md. Rather than reuse the old number winch panel or an inventory-only gate, the original Velmora F encounter makes the weight position visible, requires a secured brake, lets the player accompany a cart or operate an anchored pulley, and locks access until the bridge reaches its final physical pose. Range pauses motion and the player must actually cross the deck before earning evidence. The guided rail and hinge positions are prescribed rather than a free force-driven mechanism; no copied layout or assets. Tuning and real co-op brake coordination await playtest.

## 050 · Optional ranged encounter
[Horizon Zero Dawn's opening lesson](https://www.gamerguides.com/horizon-zero-dawn/guide/walkthrough/prologue/a-gift-from-the-past/follow-the-linear-pa) and [Tomb Raider's forest hunt](https://www.neoseeker.com/tomb-raider-2013/walkthrough/Coastal_Forest_Southern_Zone) introduce the bow early. [Rise's scouting encounter](https://www.tombraiders.net/stella/walks/TR10walk/details/siberian-wilderness-16.html) makes a missed shot useful for distraction. VELMORA uses a voluntary target board at camp and impact noise at the mill. Keep training off the critical path and leave both stealth approaches open.

## 051
Follow-up to 050 and the cover/stealth research in COMBAT.md. Preserve distraction on impact and allow repositioning between shots. Two-hit incapacitation and the short stagger are provisional tuning choices. Test mobile tracking of moving targets before final balancing.

## 052
[Uncharted 4 melee introduction](https://www.gamepressure.com/uncharted4/uncharted-4-chapter-2-infernal-place-walkthrough/z489b1) and the existing defense and stealth research inform a staged counter opportunity at the mill. Use movement intent to choose a physical retreat during the telegraph, and offer a strike after deflection. Mobile timing and readability need playtesting.

## 053 · Mechanical choices
The earlier Rise scouting encounter reference covers charged shots. A partial draw gives faster follow-up and a shorter flight, while a full draw improves reach. Reuse the original campaign's measured transfer mechanic at the station. Give each physical access route its own balance constraints and let players take their partial setup to the other control. Evaluate difficulty with new players.

## 054 · Distraction choice
Extend the Rise scouting reference recorded above. A player without a bow can separate a patrol by placing a delayed sound and leaving before it triggers. The limited recipe competes with field ammunition. Test whether the risk of approaching the yard pays off compared with ranged distraction.

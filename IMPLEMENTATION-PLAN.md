# Implementation plan — Chapter 01

**Aktuálne zadanie z 28. 12. 2026 pre novú kampaň**. Platí poradie audit → vizuálne jadro → postava, fyzika a kamera → interakcie, hádanky a AI → štyri kapitoly → zvuk, rozhranie, ukladanie a optimalizácia. Každú fázu uzatvára kontrola funkcií, nedostatkov, stability a pripravenosti. [Výsledok auditu a rozhrania](design/TEMPLE-AUDIT.md). Otvorená je fáza 2. Pôvodný plán nižšie patrí k existujúcej expedícii.

2026-12-27. Chapter 01 alone targets 45 minutes; eight chapters target 8–12 hours overall (working schedule 540 minutes). Eight locations in CHAPTER-01-REDESIGN.md are sectors of one chapter, not eight chapters. Dimensions and timings are proposals, not measured results.
## Gate 0 — baseline
Read AGENTS, audit records, GDD, roadmap and redesign. Finish outstanding source/asset review, verify licenses, run existing unit and browser tests and record baseline commit/results. Resolve blocking defects before expansion. Preserve protagonist rig/animation work. No new gameplay until design reconciled with existing docs.
## Ordered implementation blocks
| Block | Deliverable | Acceptance / dependency |
|---|---|---|
| 01 | Stable world IDs, mission graph, sector definitions, coordinate bounds | Existing chapter still playable; alternative prerequisites and invalid transitions tested |
| 02 | Versioned save/checkpoint migration and host snapshot schemas | Old save recovery, branching checkpoints, bounded payloads, duplicate rejection; depends 01 |
| 03 | Jolt swept traversal, camera clearance, independent NPC body support | 30/60/120 render-rate tests, ten repeats per obstacle, no wall penetration; depends 01 |
| 04 | Eight-sector greybox, proposed 320x480m bounds, portals, elevation, route graph | Walk all mandatory and alternate routes, seam/collision checks, no empty padding; depends 01–03 |
| 05 | Context input state machine, cancellation, hold semantics, map discovery | One joystick, camera drag, two slots, manual jump/stealth retained; touch/keyboard/gamepad tests |
| 06 | Reusable rope anchors, climb/descent and equipment interactions | Safe attach/detach, blocked path recovery, solo/co-op ownership; depends 03–05 |
| 07 | Flood station physical flow and visible rescue NPC | Two solutions, safe evacuation, reset, no unavoidable drowning; depends 06 |
| 08 | Sawmill patrol navigation, sight/noise, cover, distraction | Independent NPC instances, bounded pursuit, last-known position, bypass; depends 03–05 |
| 09 | Optional defense and combat | Telegraph, dodge, obstruction/range recheck, retreat, checkpoint recovery; depends 08 |
| 10 | Ridge/quarry routes and bridge weight/brake/rope mechanics | Physical state and collision agree; solo anchor alternative; depends 06 |
| 11 | Rockfall, shelter, underground water channels, narrative evidence | Readable warnings, optional recorder effect, safe reset and player-controlled exit |
| 12 | Sector lifecycle, art, licensed assets, spatial sound and indoor weather | Profile each sector; no visual/collision mismatch or resource growth on repeated traversal |
| 13 | End-to-end co-op and save integration | Real two-device connection, reconnect, authority, no duplicate rewards, solo save isolation |
| 14 | Final chapter acceptance | Both protagonists, all routes, real Android performance and blind first-time playtests |
## Cross-cutting requirements
Every block: inspect current code and relevant research; write tests before or alongside changes; run existing regressions; record actual results, known defects and commit; no unverified completion claims. Maintain static GitHub Pages runtime, pinned CDN dependencies, no mandatory backend. Use Jolt only. Do not modify protagonist rig/animation without explicit approval.
Performance: profile from block 04 onward, not only block 12. Target stable 60 FPS on POCO X7 Pro at suitable quality; 16.67 ms frame budget, track p95/p99, GPU timing if available, draws, triangles, memory and thermal behavior. Earlier suggested 150–220 draws and 250–400k visible triangles are provisional High targets, not hard guarantees. Sector unload must release owned resources without disposing shared assets. Distant AI lower-frequency updates, physics fixed 60 Hz. No paid assets or services without approval.
## Release gates
Unit tests and deterministic browser tests are necessary but not sufficient. Run normal real-time browser sessions, real touch device, actual WebRTC across devices, save/reload and alternate routes. Blind human tests measure active play, confusion, deaths and optional exploration. Proposed 35–55 min median main-route band, target 45; adjust meaningful content rather than timers or movement speed. No chapter 2 implementation before chapter 1 acceptance. Outstanding baseline audit/runtime/asset verification explicitly open.

## Implementation checkpoint — 2026-12-27
Block 01 partial: chapter-layout.js and mission-graph.js implemented as independent modules; protocol horizontal bounds use proposed layout. Regression run 52128494294 at e1addf8 succeeded (71 checks). Legacy quest system remains live. Physical sector geometry, mission integration, save migration and real multiplayer acceptance remain outstanding. S01 traversal collision remains unresolved; no expanded world runtime acceptance claimed.

## Production correction — 2026-12-27
Freeze expansion of the standalone terrain lab. Keep it as a regression fixture, not a separate game or a milestone per obstacle. Existing experimental ascent and course checks are unverified and do not close S01. Preserve manual jump and stealth intent; no automatic replacement of jump without an explicit context design review.
Next coherent delivery: integrate a playable camp–forest–flood-station greybox slice into the actual campaign, with authored routes, physical traversal, mission prerequisites, checkpoint persistence and rescue interaction. Resolve traversal blockers within that delivery; do not claim acceptance until browser and device tests pass. Then expand the same reusable systems into sawmill patrol/stealth and the remaining sectors. Keep the existing playable chapter available until replacement passes acceptance. No protagonist rig/animation changes. Report progress by integrated deliverable, not by individual commits. Existing blocks and release gates remain binding.

## 045 checkpoint
Partial blocks 03/04/07/08 integrated in the opt-in A–D path. Independent technician and two guarded sawmill routes now run in the same Jolt terrain and persist through the existing preview save. See DEVELOPMENT-STATUS.md and TESTING.md. Do not mark the chapter or combat complete. Remaining dependencies include robust navigation, optional defense, reusable rope, physical water and ladder mechanics, art, co-op and release/device acceptance.

## 046 checkpoint
Blocks 08/09 progressed: static authored obstacle detour, last-known position and limited pursuit, optional telegraphed deflection/retreat, damage and checkpoint recovery verified in Jolt and both browser routes. Added safe approach persistence and two localized quarry evidence variants. Partial defense, no final dodge/animation/weapon system or co-op. Next dependency: block 06 reusable rope with safe attach, motion/clearance and release, then block 10 ridge/quarry (E), not chapter 2. No final release gate closed.

## 047 checkpoint
Block 06 partial (reusable solo fixed-rope attach, reversible descent/climb, stop, swept motion, endpoint release and checkpoint recovery). Block 10 partial (sector E ridge and quarry, three authored mantles, independent ridge vs rope evidence and persistent route checkpoint, return shortcut). Both alternate A–E routes passed browser and actual Jolt tests. Co-op ownership, final rope/character animation, optional recorder and full art are open. Next coherent implementation is the F bridge weight/brake/pulley state and physics; keep G/H and chapter release gates separate.

## 048 checkpoint
Block 10 partial: F gorge geometry, physical guided cart/pulley load, brake ordering, rotating collision deck, release gates, ordered physical crossing, safe checkpoint and durable route restored. Both A–F paths and original campaign verified. Not a full constraint solver or co-op. Next block 11: G rockfall warning/shelter, optional recorder effect; then H intake water routing and player-controlled chapter exit. Do not equate six playable greybox sectors with final chapter acceptance.

## 049 checkpoint
Block 11 functional solo blockout: G warning, dynamic Jolt rockfall, alternative covered/exposed paths, optional saved recorder and shelter checkpoint; H dual-valve drainage with visible channels, real moving gate, ordered crossing, evidence and explicit saved chapter exit/free exploration. The preview now reaches all eight sectors and eleven mission milestones. Actual fluid simulation, recovery supplies, richer evidence and final art remain open; the prototype recorder is after F. Block 04 traversal is connected but design/visual and route quality acceptance remains pending. Next: block 12 sector presentation and lifecycle, then block 13 two-client ownership and block 14 real device and natural playtime acceptance. No chapter 2 until chapter 1 reaches quality gate.

## 050 checkpoint
Optional ranged prototype integrated across camp and sawmill. Next, evaluate touch aiming and readability, coordinate hand poses and equipment with the animation pass, test resource balance and expand meaningful choices in Chapter 1. Existing sector presentation, co-op and duration gates remain open.

## 051 checkpoint
Ranged combat now has travel time, gravity, persistent guard damage and collision cleanup. Follow up with mobile aim and animation coordination, combat feedback and playtesting across routes. Preserve optional stealth and original campaign.

## 052 checkpoint
Sawmill close combat, alert sharing and unarmed save support implemented. Follow up with dedicated animation clips and physical phone controls and balance testing. No new chapter or change to the original campaign.

## 053 checkpoint
Mechanics work in the solo preview covers alternate hydraulic solutions and variable bow draw. As of 058 the same developer handles gameplay, map, environment, animation and optimization. Coordinate integration through the existing anchor IDs. Still need blind playtests, physical device controls, difficulty tuning and measured chapter duration.

## 054 · Tactical choices
Implemented a limited shared supply budget and selective delayed distraction in solo preview. Next evaluate stealth against the generator and bow with human players before adjusting timing and costs. Chapter duration remains unmeasured.

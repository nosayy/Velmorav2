# Implementation roadmap
Read AGENTS.md, GDD.md, ARCHITECTURE.md, TESTING.md before work. All stages pending verification. Work in coherent blocks, do not implement every feature superficially.
1. Inventory source and assets; audit CI; create baseline test report; validate pinned Three.js/Jolt/PeerJS on Pages; establish modular boot and error handling.
2. Build rigged character asset pipeline, licensed asset manifest, animation state machine and blending; prove locomotion clips in runtime.
3. Implement capsule locomotion, manual jump, camera collision, two-slot Smart Controls; pass controller tests.
4. Build natural forest/valley environment, coherent scale, terrain, PBR assets, lighting, sound and quality profiles; inspect actual screenshots.
5. Implement physically validated ledge/mantle/climb/crouch/crawl and interactions; regression tests.
6. Build first narrative chapter: opening, integrated tutorial, exploration, meaningful puzzle, hazard, checkpoint, continuation. Measure 20–30 min target; no filler.
7. Integrate campaign saves, inventory, quests, combat and stealth; validate progression.
8. Integrate two-player co-op and test two independent clients; reconnect and shared state.
9. Optimize, verify mobile/desktop, accessibility and deployment.
10. Expand campaign chapter by chapter toward 8–12 hours.
## Per-block exit
Read current state; implement; run available tests; fix regressions; update records; commit coherent changes; report commit SHA, changed files, actual results and blockers. Never overwrite unrelated work. If runtime verification is unavailable, report it and do not claim acceptance. Do not merge unrelated branches or use paid services without approval.
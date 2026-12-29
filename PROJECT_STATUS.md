# PROJECT STATUS

**Project:** VELMORA V2  
**Status:** DESIGN CONSOLIDATION IN PROGRESS  
**Branch:** `docs/open-world-architecture`

## Current direction
Story-driven third-person 3D open-world action RPG; Android-first; solo and online co-op for two players; playable protagonists Mara Voss and Adam Kováč.

## Existing foundation to preserve
- Existing catacomb opening and temple scene.
- Mara and Adam models, rigs, animation assets and Blender workflow.
- Three.js runtime, Jolt Physics, movement, camera and touch controls.
- Existing save/settings and puzzle mechanisms, subject to source audit.
- Existing combat and co-op code must be audited before being described as complete.

The catacomb section is an existing opening/prototype, not the limit of the intended game.

## Documentation cleanup
- [x] Align `AGENTS.md` with VELMORA V2 direction.
- [x] Align `GEMINI.md` with VELMORA V2 direction.
- [x] Replace README's obsolete catacombs-only project description.
- [ ] Consolidate valid design, character, world, co-op, combat, Android and performance information into the master plan.
- [ ] Create and review `VELMORA_V2_MASTER_GAME_PLAN.md`.
- [ ] Archive or remove superseded planning documents after checking references.
- [ ] Verify documentation links and branch CI.

## Current next task
Inspect and consolidate existing design/technical documents. Do not delete source code, assets, tests or useful technical records as part of documentation cleanup.

## Important constraints
- Do not claim Android release readiness, sustained performance or working two-device co-op without real evidence.
- Do not rewrite the engine or stable systems without benchmark evidence and an explicit technical rationale.
- Combat Lab is optional; gameplay may be developed and integrated directly into the main game.
- Mark every design item as approved, proposed, implemented or verified. Never conflate these states.

## Last documentation commits
- `3f4ab0c` — AGENTS instructions aligned.
- `9f8cd0b` — GEMINI instructions aligned.
- `4a00b5e` — README aligned.

No source-code changes or runtime tests were performed as part of these documentation-only commits.

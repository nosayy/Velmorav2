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
- Combat rules prototype, Combat Lab and network modules are foundations only; do not describe them as integrated production systems without proof.

The catacomb section is an existing opening/prototype, not the limit of the intended game.

## Useful documents already inspected
- `VELMORA-OPEN-WORLD-ARCHITECTURE.md`: broad target architecture draft; consolidate and reconcile before promoting any content to approved status.
- `BLENDER-ASSET-PIPELINE.md`: detailed asset workflow reference; retain technical value and avoid duplicating it unnecessarily.
- `CHARACTERS.md` and `CHARACTER-ASSET-PRODUCTION-PLAN.md`: preserve current character facts and Mara's planned Blender bow/archery work.
- `ASSET-AUDIT.md`, `AUDIT*.md`, `BASELINE-VERIFICATION.md`, `PERFORMANCE-RESEARCH.md`: historical evidence only; retain provenance and limitations.
- `PROGRESSION.md`: existing two-slot save/checkpoint behaviour; reconcile with target save architecture.

## Documentation cleanup
- [x] Align `AGENTS.md` with VELMORA V2 direction.
- [x] Align `GEMINI.md` with VELMORA V2 direction.
- [x] Replace README's obsolete catacombs-only project description.
- [x] Add `PROJECT_STATUS.md`, `DECISIONS_LOG.md` and `TEST_RESULTS.md`.
- [x] Inventory 46 root Markdown files and create `DOCUMENTATION-MIGRATION-MAP.md` with proposed disposition for each.
- [x] Assemble `MASTER-PLAN-WORKING-DRAFT.md` from owner-confirmed direction and repository evidence; clearly label proposals and open decisions.
- [x] Expand AAA gap audit into six linked specialist planning documents (all PROPOSED).
- [ ] Review and approve/revise the working draft and specialist proposals with the project owner.
- [x] Add an initial dated technical comparison for Android packaging/rendering and two-player backend options; keep choices provisional.
- [ ] Prototype Capacitor packaging and benchmark on physical Android devices.
- [ ] Compare Colyseus and Nakama using a two-device co-op vertical slice; choose backend only after tests.
- [x] Owner approved host-owned world progression, individually owned character progression and two campaign slots per player.
- [ ] Owner review: guest/host disconnect, reconnect grace period and no-host-migration rules.
- [ ] Create and review `VELMORA_V2_MASTER_GAME_PLAN.md`.
- [ ] Archive or remove superseded planning documents after checking references.
- [ ] Verify documentation links and branch CI.

## Current next task
The AAA planning gaps have been expanded into six linked specialist plans: `QUEST-NARRATIVE-PIPELINE.md`, `WORLD-EXPLORATION-PLAN.md`, `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md`, `UI-AUDIO-ACCESSIBILITY-PLAN.md`, `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md` and `PRODUCTION-QA-RELEASE-PLAN.md`. All are PROPOSED and require owner review; none are implemented runtime features. Next reconcile the specialist plans, approve/revise product scope in priority order, then define the smallest integrated vertical slice. Still open: disconnect/reconnect policy, MVP content scope, release/commercial model and technical experiments. Do not create the final master handoff or delete legacy documents yet.

## Important constraints
- Do not claim Android release readiness, sustained performance or working two-device co-op without real evidence.
- Do not rewrite the engine or stable systems without benchmark evidence and an explicit technical rationale.
- Combat Lab is optional; gameplay may be developed and integrated directly into the main game.
- Mark every design item as approved, proposed, implemented or verified. Never conflate these states.

## Last documentation commits
- `3f4ab0c` — AGENTS instructions aligned.
- `9f8cd0b` — GEMINI instructions aligned.
- `4a00b5e` — README aligned.
- `fd869c5` — project status created.
- `a37ea81` — decisions log created.
- `60b6025` — test results record created.

No source-code changes or runtime tests were performed as part of these documentation-only changes.

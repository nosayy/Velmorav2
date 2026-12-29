# PROJECT STATUS

**Project:** VELMORA V2  
**Status:** M1 IN PROGRESS — solo opening extended to the aqueduct lookout<br>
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

## Primary orientation documents
- `GPT-6.3-IMPLEMENTATION-HANDOFF.md` — mandatory prompt, read order, autonomy and token-saving workflow.
- `AGENTS.md` — mandatory contributor/agent rules.
- `MASTER-PLAN-WORKING-DRAFT.md` — consolidated game direction and technical constraints.
- Six linked specialist plans — read only for the current task.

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
- [x] Prepare GPT-6.3 implementation handoff, copy-ready prompt and token-efficient document routing.
- [x] Add an initial dated technical comparison for Android packaging/rendering and two-player backend options; keep choices provisional.
- [ ] Prototype Capacitor packaging and benchmark on physical Android devices.
- [ ] Compare Colyseus and Nakama using a two-device co-op vertical slice; choose backend only after tests.
- [x] Owner approved host-owned world progression, individually owned character progression and two campaign slots per player.
- [ ] Owner review: guest/host disconnect, reconnect grace period and no-host-migration rules.
- [ ] Create and review `VELMORA_V2_MASTER_GAME_PLAN.md`.
- [ ] Archive or remove superseded planning documents after checking references.
- [ ] Verify documentation links and branch CI.

## Current playable checkpoint — 2026-12-29
- **IMPLEMENTED** and **VERIFIED** in local Chromium at `082eeadf`. Insert the Eye, operate the bronze wheel to its right, walk through the rising sluice to the outdoor terrace. Return through the same passage. The aqueduct is scenery only.
- **PROPOSED** path and place names. This reversible continuation follows the existing `lit` checkpoint and reuses Jolt lifts, masonry, vegetation and contextual input. There is no new permanent button, profile migration, loot or network state.
- Source: `src/temple/spillway.js`, `gallery.js`, `play.js`, `menu.js`, `atmosphere.js`, `haze.js`. Save stages: `PROGRESSION.md`. Evidence and build: `TEST_RESULTS.md`.
- **Unverified** on physical Android and two-device CO-OP. No performance or release claim.
- **Next task (PROPOSED)**: build one walkable descent from the terrace's east side to the foot of the aqueduct, with a reversible route back. Exercise both heroes starting from `terrace` in `tests/temple-play-browser.cjs`. Keep the old checkpoint safe and avoid extending the campaign schema.

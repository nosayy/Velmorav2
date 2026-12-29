# PROJECT STATUS

**Project:** VELMORA V2  
**Status:** M1 IN PROGRESS — first free-roaming solo area and local quest<br>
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
- **IMPLEMENTED** at `e5e68ddb`. From the quay walk under the central aqueduct arch (x=4, z=−96). No lever required. Explore the camp, western ruins and eastern tower in any order. Collect both survey fragments and assemble them at the fire. Pause from the terrace onwards for the journal and schematic map. The optional shortcut remains session-local.
- **PROPOSED** geography, quest, XP and balance. This first bounded outdoor slice replaces the previously proposed linear crawl passage following owner direction. It includes local quest progress and one personal perk, no general inventory, level system, NPC simulation or online authority.
- Source: `src/temple/vale.js`, `survey.js`, `journal.js`, `gallery.js`, `aqueduct.js`, `spillway.js`, `play.js`, `menu.js`, `play.css`, `haze.js`, `temple.html` and `src/player/controller.js`. See `PROGRESSION.md` for saves and `TEST_RESULTS.md` for verification. Physical Android, sustained performance, and two-device CO-OP remain unverified. Check first-entry terrain construction on real hardware.
- **Next task (PROPOSED)**: integrate one optional encounter near the north ridge in the main game using the existing sentinel and combat adapters. Keep all three survey sites accessible without combat. Check disengagement, checkpoint recovery and both heroes with the two contextual action slots.

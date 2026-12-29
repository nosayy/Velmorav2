# PROJECT STATUS

**Project:** VELMORA V2  
**Status:** GPT-6.3 IMPLEMENTATION HANDOFF PREPARED — DESIGN/IMPLEMENTATION TRANSITION  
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

## GPT-6.3 handoff status
The owner has delegated detailed planning of the first playable slice, technical choices and implementation sequencing to GPT-6.3. Do not block on routine owner approval. Make reversible decisions, label unapproved scope PROPOSED, document rationale and continue. Ask only for product-defining or irreversible decisions described in `GPT-6.3-IMPLEMENTATION-HANDOFF.md`.

Six specialist plans exist and are linked from the master: quest/narrative, world exploration, puzzle framework, UI/audio/accessibility, player recovery/CO-OP experience and production/QA/release. They are proposals, not implemented features. GPT-6.3 should select the smallest coherent slice itself; do not create another planning-only phase.

**Exact next task for GPT-6.3:** follow `GPT-6.3-IMPLEMENTATION-HANDOFF.md`, verify the current repository baseline from status and relevant code/tests, choose the first smallest valuable end-to-end implementation task, state acceptance criteria, then implement and test it. Preserve the current branch until instructed otherwise.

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


## Current handoff limitation
This update changes documentation only. No game code, assets, Android package or runtime behaviour was changed. Build/runtime/Android/two-device CO-OP tests remain unrun by this documentation task.

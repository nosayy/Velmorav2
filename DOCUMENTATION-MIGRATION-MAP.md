# Documentation Migration Map — VELMORA V2

**Status:** working inventory; no files are deleted or moved by this document.  
**Branch:** `docs/open-world-architecture`  
**Purpose:** consolidate the repository without losing useful technical facts, asset provenance, historical evidence or test procedures.

## Source-of-truth hierarchy

1. `GPT-6.3-IMPLEMENTATION-HANDOFF.md` — primary agent orientation, prompt, routing and context efficiency.
2. `AGENTS.md` — mandatory contributor/agent rules.
3. `PROJECT_STATUS.md` — current state and exact next task.
4. `DECISIONS_LOG.md` — owner-approved decisions; proposed entries clearly separated.
5. `MASTER-PLAN-WORKING-DRAFT.md` — consolidated working design/technical plan until the final master is intentionally created.
6. Specialist plans — authoritative detail only within their own domain; linked from master.
7. `TEST_RESULTS.md` — executed tests and evidence.
6. Specialist implementation references — only where they contain actionable detail not worth duplicating in the master plan. Their scope and status must be linked from the master plan.
7. Historical records — evidence only; never current design authority.

## Consolidation rules

- The master plan must distinguish **APPROVED**, **PROPOSED**, **IMPLEMENTED** and **VERIFIED**.
- A statement in an old file is not approved merely because it is written as a requirement.
- Old documents that claim the game is exclusively catacombs-only conflict with the current VELMORA V2 open-world direction. Preserve their accurate descriptions of the existing prototype, but do not carry their obsolete scope restrictions into the target plan.
- Existing runtime facts, save keys, asset paths, test commands, commit identifiers and measured results must be preserved accurately.
- Historical metrics must retain their environment and limitations. Do not present SwiftShader or one-sample measurements as Android benchmarks.
- Do not delete files until repository-wide links, imports, workflows, scripts and external references have been checked.

## File-by-file disposition

| Existing file | Proposed destination / action | Reason |
|---|---|---|
| `README.md` | Keep as concise entry point | Already aligned to VELMORA V2 and points to operational documents. |
| `AGENTS.md` | Keep | Contributor rules, context efficiency, research and evidence discipline. |
| `GEMINI.md` | Keep only if the repository still uses Gemini-specific instructions; otherwise archive after checking consumers | Agent-specific duplicate instructions can drift. |
| `PROJECT_STATUS.md` | Keep and maintain | Short current status and next task. |
| `DECISIONS_LOG.md` | Keep and maintain | Durable approved decisions, separate from proposals. |
| `TEST_RESULTS.md` | Keep and maintain | Actual executed test evidence. |
| `VELMORA-OPEN-WORLD-ARCHITECTURE.md` | Extract/reconcile into master plan; retain temporarily as source | Broad target architecture draft; not yet approved wholesale. |
| `GDD.md` | Extract existing prototype facts; supersede obsolete scope text | Describes current catacomb prototype, not the intended open-world game. |
| `WORLD.md` | Extract current prototype geography; supersede target-scope claims | Current scene facts are useful; catacombs-only restriction is obsolete. |
| `CHAPTERS.md` | Archive as prototype sequence after extracting sequence facts | Not the future campaign structure. |
| `CHAPTER-01.md` | Preserve as current prototype walkthrough/reference | Useful scene and puzzle acceptance details. |
| `CHAPTER-01-REDESIGN.md` | Archive after checking for unique implementation details | Older redesign, not the current story plan. |
| `CHAPTER-01-ASSET-CATALOG.md` | Merge useful asset references into asset inventory; archive | Narrow scene asset snapshot. |
| `STORY.md` | Replace target story content in master with new proposed story; retain existing environmental anchors | It explicitly says the full story is not defined. |
| `DIALOGUES.md` | Extract localization rules and existing text anchors; archive or retain only if active localization work uses it | Old catacomb-only dialogue notes. |
| `ART-DIRECTION.md` | Reconcile visual principles into master; retain as art production reference only if expanded beyond catacombs | Current visual notes are narrow. |
| `ASSET-CATALOG.md` | Merge verified inventory facts; supersede stale procurement scope | Must not be treated as a complete asset manifest. |
| `ASSETS.md` | Keep as asset provenance/licensing policy or merge into master and retain a short checklist | License, author, redistribution and validation requirements. |
| `ASSET-AUDIT.md` | Archive as dated provenance evidence | Contains 48/48 asset path/hash verification and unresolved licensing/provenance checks; historic device observation is qualitative only. |
| `BLENDER-ASSET-PIPELINE.md` | Retain as specialist production standard; summarize constraints in master | Detailed actionable Blender/glTF workflow. |
| `CHARACTERS.md` | Merge authoritative character facts into master; retain only if detailed rig/asset reference remains useful | Existing models, rigs, clips and asset paths must be preserved. |
| `CHARACTER-ASSET-PRODUCTION-PLAN.md` | Retain as specialist production checklist; summarize Mara bow requirements in master | Detailed bow, arrow and animation pipeline. |
| `COMBAT.md` | Merge existing prototype boundaries into master | Does not describe full combat. |
| `COMBAT-RULES-PROTOTYPE.md` | Retain as implementation/test reference | Deterministic rules prototype is not integrated into active temple runtime. |
| `COMBAT-LAB.md` | Retain as optional lab usage/reference | Explicitly a sandbox, not a mandatory development stage. |
| `MOBILE-COMBAT-ADAPTER.md` | Retain as implementation reference until integrated or superseded | Touch adapter is isolated and not active in temple runtime. |
| `MOBILE-COMBAT-CONTROLS.md` | Merge approved mobile UX principles into master; retain detailed control spec if still used | Proposed mobile combat interaction design. |
| `MOBILE-COMBAT-PROTOTYPE-PLAN.md` | Reconcile stages and integration boundary with master; retain until implementation completes | Contains a useful audit of existing touch/camera/player responsibilities. |
| `CRYPTBOUND-SENTINEL.md` | Retain as enemy prototype specification; mark proposed/unintegrated | Useful first-enemy state machine and integration gates; values are prototype tuning. |
| `COOP-DESIGN.md` | Supersede with the new two-player session/code model in master; preserve any unique network safety findings | Old file is only a brief catacomb co-op note. |
| `PROGRESSION.md` | Merge exact existing save-slot keys and checkpoint migration facts into master; retain as migration reference if necessary | Existing two slots are per position/character key; don't confuse with future world-save design. |
| `PUZZLES.md` | Extract existing temple puzzle rules into prototype reference/master | Useful puzzle behaviour and state. |
| `MECHANICS-MATRIX.md` | Replace with a VELMORA V2 feature/status matrix in master; archive old matrix | Old matrix only covers catacombs. |
| `GAMEPLAY-RESEARCH.md` | Merge any reusable principles and cite sources; archive old narrow document | Existing notes are not a current AAA research review. |
| `PERFORMANCE-RESEARCH.md` | Preserve as dated historical evidence; summarize verified constraints in master | Contains a one-sample estimate and SwiftShader comparison, not device benchmark proof. |
| `AUDIT.md`, `AUDIT-INTEGRATION.md`, `AUDIT-2026-12-27.md` | Archive as dated audit records; extract still-open risks and resolved findings | Preserve provenance, commit-specific tests and unresolved findings. |
| `BASELINE-VERIFICATION.md` | Archive as historical verification evidence | Results belong to a specific old commit and environment. |
| `DEVELOPMENT-STATUS.md` | Merge relevant prototype status into `PROJECT_STATUS.md`/test records; archive full dated detail | Long-lived status will drift; preserve exact scene facts and test limitations. |
| `IMPLEMENTATION-PLAN.md` | Extract reusable mechanics and technical risks only if compatible with new world plan; archive old catacomb expansion plan | It is a detailed plan for one narrow legacy continuation. |
| `ROADMAP.md` | Supersede with approved project milestones in master/status; archive | Duplicates and conflicts with target open-world roadmap. |
| `STABILIZATION-BACKLOG.md` | Extract still-open prototype bugs into status/backlog; archive completed historical list | Not the future product roadmap. |
| `SOUND-DESIGN.md` | Merge concise audio principles into master; retain if active implementation requires detailed audio spec | Currently generic and short. |
| `ARCHITECTURE.md` | Reconcile active runtime facts with target architecture; keep as a concise code architecture reference if it remains accurate | Existing runtime structure must not be confused with proposed modules. |
| `TESTING.md` | Keep as test procedure reference; summarize quality gates in master | Contains concrete browser and Android test instructions. |

| `QUEST-NARRATIVE-PIPELINE.md` | Keep as active specialist plan; link from master | Detailed quest/dialogue/cinematic production rules; proposed, not approved. |
| `WORLD-EXPLORATION-PLAN.md` | Keep as active specialist plan; link from master | Navigation, exploration pacing, NPC reactivity and world simulation decisions. |
| `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md` | Keep as active specialist plan; link from master | Reusable puzzle design, hints, solo/co-op and softlock validation. |
| `UI-AUDIO-ACCESSIBILITY-PLAN.md` | Keep as active specialist plan; link from master | Whole-game UX, audio and accessibility scope; does not replace detailed combat touch spec. |
| `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md` | Keep as active specialist plan; link from master | Damage/recovery/difficulty and co-op player-experience rules. |
| `PRODUCTION-QA-RELEASE-PLAN.md` | Keep as active specialist plan; link from master | Vertical slice, MVP scope, content pipeline, QA, telemetry and release operations. |

## Additional checks before any archive/move/delete

1. Search every Markdown file for links to each candidate.
2. Search source, HTML, scripts, CI workflows and build files for references to candidate paths.
3. Check GitHub Pages links, README links and external agent instructions.
4. Identify whether any document is used by a prompt, automation or external workflow.
5. Move archival evidence under a dated `docs/archive/` folder only after all links are updated.
6. Verify all remaining links and run relevant documentation/build checks.
7. Do not delete historical audit/test evidence simply to reduce the root file count.

## Immediate next work

1. Review the six new AAA gap specialist plans and resolve overlaps/dependencies; keep all proposed features visibly unapproved.
2. Choose a minimal integrated vertical slice using `PRODUCTION-QA-RELEASE-PLAN.md`.
3. Reconcile save/progression and co-op disconnect architecture without assuming the prototypes are integrated.
4. Establish the Android benchmark and packaging decision process.
5. Check every new internal Markdown link and branch CI before declaring planning complete or creating the final handoff package.


## GPT-6.3 handoff routing

`GPT-6.3-IMPLEMENTATION-HANDOFF.md` is the mandatory entry point for the implementation agent. It contains the read order and a copy-ready prompt. Legacy documents remain preserved as evidence/prototype references; they must not be loaded wholesale or treated as current product scope. GPT-6.3 should open only the specialist document needed for the active task. The owner delegated selection of the first playable slice and ordinary implementation decisions to GPT-6.3; routine owner approval is not a blocker.

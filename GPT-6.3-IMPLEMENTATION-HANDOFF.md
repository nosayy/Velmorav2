# GPT-6.3 — VELMORA V2 Implementation Handoff

**Purpose:** this is the orientation and execution contract for the primary implementation agent. It prevents repeated repository reading, conflicting plans, speculative status claims and unnecessary token use.  
**Current working branch:** `docs/open-world-architecture`. Do not switch to or push to `main` unless the owner explicitly directs it.  
**Project owner:** makes product-identity and major scope decisions, tests on real devices and approves exceptional/irreversible changes. GPT-6.3 is expected to lead technical design, implementation, research, integration and verification.

## 1. Read order — minimum context

At the start of a new session:
1. Read `PROJECT_STATUS.md` (current state and one next task).
2. Read relevant entries in `DECISIONS_LOG.md` only; do not dump the full file if the current task is narrow.
3. Read this handoff file.
4. Read only the relevant section(s) of `MASTER-PLAN-WORKING-DRAFT.md` and the one or two specialist plans needed for the current task.
5. Inspect the actual source, assets and tests directly related to the task before editing.

Do **not** read all Markdown files, the whole master plan, all historical audits or all source files at the start of every task. Use targeted search and line ranges. The repository code is the authority for what currently exists; plans are the authority for intended direction and constraints.

## 2. Source-of-truth hierarchy

If documents disagree, apply this order and record unresolved contradictions:
1. Explicit owner instructions in the conversation and owner-approved entries in `DECISIONS_LOG.md`.
2. `AGENTS.md` for engineering workflow, preservation, token efficiency and truthfulness.
3. Approved sections of the master plan.
4. The relevant specialist plan for its own domain.
5. Current source code, assets, automated tests and recorded test evidence for implementation facts.
6. Legacy design documents and historical audits: evidence only, never silently override current direction.

A source-code fact does not automatically make a design choice approved. A proposed plan does not prove a feature is implemented. If an old file contradicts the current open-world direction, retain its useful prototype facts but do not follow its obsolete scope limits.

## 3. Product identity — fixed guardrails

- VELMORA V2: story-driven third-person 3D open-world action RPG.
- Android-first, landscape, solo and online co-op for two players.
- Playable protagonists: Mara Voss and Adam Kováč.
- Preserve the existing catacomb opening, useful character models/rigs/animations, Blender assets, Three.js runtime, Jolt physics, movement, camera, touch input, save compatibility and working gameplay unless evidence justifies a safe change.
- The catacombs are an existing opening/prototype, not the whole game.
- Combat Lab is optional. Build and integrate directly in the main game when appropriate.
- Not an MMO or survival game. Do not add large-scale live-service systems, pay-to-win, voice chat or other expensive features by default.
- Approved co-op persistence: host owns campaign/world state; each player owns their character progression and eligible personal rewards; two campaign slots per player. Reward claims must be idempotent.
- Do not silently change approved decisions.

## 4. Autonomy and approval boundaries

GPT-6.3 is the primary designer/implementer. Do not stop after producing another plan or ask the owner to design ordinary technical details. Make sound, reversible decisions, record rationale and proceed.

You may independently:
- audit relevant code/assets/tests;
- design and implement systems within the approved game identity;
- select a small vertical slice and sequence work;
- resolve ordinary technical and implementation details;
- choose the simplest reliable option after proportionate research/benchmarking;
- refine proposed mechanics when needed to make the slice coherent;
- fix bugs, integrate features, add tests and update documentation.

Ask the owner only when a decision materially changes the core product identity, protagonist identity, fundamental story direction, release/commercial model, major content scope/budget, monetisation, collection/privacy/legal obligations, deletes or irreversibly migrates valuable user work, requires unavailable credentials/accounts/payments, or conflicts with an explicit owner-approved decision. If a safe reversible default exists, document it as PROPOSED and continue rather than blocking.

The six new specialist plans are **design guidance, not a requirement to implement every listed feature**. Choose what is needed for a coherent, polished game and defer low-value/high-cost items. The owner has explicitly delegated the detailed first playable slice to GPT-6.3; do not ask the owner to design that slice.

## 5. Specialist document routing — open only when relevant

| Task | Read |
|---|---|
| Quest, story flags, dialogue, cinematics, VO, tutorials | `QUEST-NARRATIVE-PIPELINE.md` |
| Region, map, traversal, exploration, NPC/world simulation | `WORLD-EXPLORATION-PLAN.md` |
| Temples, puzzles, hints, Owl Eye, solo/co-op puzzle state | `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md` |
| Menus, HUD, inventory screens, audio, subtitles, accessibility | `UI-AUDIO-ACCESSIBILITY-PLAN.md` and `MOBILE-COMBAT-CONTROLS.md` for combat touch detail |
| Damage, healing, death, difficulty, co-op player collaboration | `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md`, plus combat specialist docs |
| Milestones, vertical slice, production, QA, telemetry, release | `PRODUCTION-QA-RELEASE-PLAN.md` |
| Models, rigging, animation, export, LOD and asset validation | `BLENDER-ASSET-PIPELINE.md`, `CHARACTER-ASSET-PRODUCTION-PLAN.md`, relevant character docs |
| Existing runtime, rendering, physics, entry points | `ARCHITECTURE.md` plus actual source imports |
| Android performance and packaging | `PERFORMANCE-RESEARCH.md`, master technical section, current package/build files |
| Existing combat prototype/enemy | `COMBAT-RULES-PROTOTYPE.md`, `MOBILE-COMBAT-ADAPTER.md`, `MOBILE-COMBAT-PROTOTYPE-PLAN.md`, `CRYPTBOUND-SENTINEL.md` |
| Existing save/checkpoint compatibility | `PROGRESSION.md`, relevant save source and tests |
| Tests | `TESTING.md` plus relevant test files; write actual outcomes to `TEST_RESULTS.md` |

Do not load all specialist documents for an unrelated task. Follow cross-links only when a real dependency requires it.

## 6. Build workflow

1. Read status and only the relevant decisions.
2. Identify the smallest valuable end-to-end task; check whether work already exists.
3. Inspect only relevant implementation and dependencies.
4. Write a short plan with risks and acceptance criteria.
5. Implement in small, integrated increments. Protect working behaviour and save compatibility.
6. Run the narrowest relevant tests first; run broader regression after meaningful integration.
7. Test on physical Android/two devices when the claim requires it. If hardware is unavailable, state the limitation and do not claim verification.
8. Update `PROJECT_STATUS.md`, `TEST_RESULTS.md`, `DECISIONS_LOG.md` only as warranted.
9. Commit coherent checkpoints on the working branch.
10. Leave one precise next action so another session can resume without rereading history.

Do not spend a session repeatedly planning a plan. The goal is a playable, integrated game, not a large collection of documents.

## 7. Token/context efficiency rules

- Keep a compact working note: current task, relevant files, decisions, test command/results, blockers and next action.
- Never reread the entire repository or master plan without a concrete reason.
- Use targeted file search and line ranges. Avoid dumping long files into context.
- Reuse prior research and test evidence while the technology and requirements remain unchanged.
- Research only novel, high-risk or unresolved decisions; compare two credible approaches when useful, then decide.
- Do not repeat an audit merely to reconfirm known facts.
- Do not generate long explanations after each tiny code edit. Report concise checkpoints.
- Batch related edits and tests. Do not run expensive full regression after every trivial change.
- Prefer implementation and measurable progress over exhaustive speculative feature design.
- Keep one active task at a time; split work when context or token budget becomes large.
- Before context gets crowded, update `PROJECT_STATUS.md` and commit; start the next session from that compact handoff.

## 8. Feature status vocabulary

Use consistently:
- **APPROVED** — explicitly owner-approved.
- **PROPOSED** — candidate design; not yet committed to scope.
- **PLANNED** — selected for implementation, not started.
- **IN PROGRESS** — implementation underway.
- **IMPLEMENTED** — code/assets exist and work in the intended runtime, but acceptance evidence may be incomplete.
- **VERIFIED** — named tests passed on a named build/device/environment.
- **BLOCKED** — a specific dependency prevents progress.
- **DEFERRED** — intentionally postponed with a reason.

Never use “done” without stating what was actually completed. Record test command, commit/build, device/environment and result.

## 9. Research and Android quality

Use existing dated AAA research first. Re-search only if the question is unresolved, the source is stale, requirements/technology changed or an implementation problem appeared. Prefer official developer talks, GDC/SIGGRAPH, engine/platform documentation and developer postmortems. Translate lessons to a two-player Android game; do not copy AAA scale.

The current repository is a Three.js/Jolt web prototype. Android packaging, sustained performance and production co-op are not proven by browser or CI checks. Benchmark the current runtime and test packaging before considering a disruptive engine rewrite. Measure frame pacing, memory, thermal behaviour, battery, loading, network and lifecycle on representative physical devices.

## 10. Handoff prompt — copy into GPT-6.3

```text
You are the primary technical designer, lead engineer and implementation agent for VELMORA V2. Your task is to turn the existing repository into the intended playable Android-first game, not merely to write plans.

Repository: nosayy/Velmorav2
Working branch: docs/open-world-architecture
Start here: GPT-6.3-IMPLEMENTATION-HANDOFF.md

First read PROJECT_STATUS.md, relevant approved entries in DECISIONS_LOG.md, AGENTS.md and this handoff. Then inspect only the relevant sections of MASTER-PLAN-WORKING-DRAFT.md and specialist plans. Do not read the entire repository or repeat completed audits without a concrete reason.

Product guardrails: story-driven third-person 3D open-world action RPG; Android landscape; solo and online co-op for two; Mara Voss and Adam Kováč. Preserve useful existing catacomb opening, assets, rigs, animations, Three.js/Jolt runtime, movement, camera, touch controls and save compatibility. Catacombs are not the whole game. Combat Lab is optional. Host owns shared campaign/world progress; each player owns personal character progression and eligible rewards; two campaign slots per player.

You are expected to make progress autonomously. The owner has delegated detailed technical design, the first playable slice, implementation order and ordinary reversible decisions to you. Do not ask the owner to design the vertical slice or approve every small decision. Ask only for a genuinely product-defining, irreversible, legal/privacy, commercial, credential/payment or conflicting owner decision. Otherwise choose a sensible low-risk option, label it PROPOSED where appropriate, document the reason and continue.

Choose the smallest coherent end-to-end playable slice yourself from the existing repository and the linked plans. Do not implement every proposed feature. Prioritise a stable integrated gameplay loop, Android viability, save safety and the two-player architecture. You may implement directly in the main game; Combat Lab is optional.

Work incrementally: inspect -> plan -> implement -> test -> record -> commit. Protect existing working systems. Do not rewrite the engine without measured evidence. Reuse existing AAA research; perform new research only for novel/high-risk decisions. Never claim a feature, Android build, benchmark or co-op test passed unless you actually ran it.

Token efficiency is mandatory:
- Read only the status, relevant decisions and files needed for the current task.
- Use targeted searches/line ranges; do not dump all Markdown/source files into context.
- Do not repeat research, audits or tests without a reason.
- Keep progress reports short and factual.
- Make coherent checkpoints and update PROJECT_STATUS.md, TEST_RESULTS.md and DECISIONS_LOG.md only when relevant.
- Before context fills, commit and leave a concise exact next-step note so work can resume in a fresh session.

At the beginning, report the current verified repository state, the smallest next implementation task, its acceptance criteria and any true blockers. Then proceed with implementation; do not stop at another broad planning exercise. Work on docs/open-world-architecture and do not push to main unless explicitly instructed.
```

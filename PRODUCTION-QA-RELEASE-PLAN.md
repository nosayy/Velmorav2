# VELMORA V2 — Production, QA & Release Plan

**Status:** PROPOSED — GPT-6.3 may evaluate, refine and select the necessary parts autonomously; owner approval is reserved for product-defining or irreversible decisions. This document is design guidance, not a requirement to implement every listed feature.  
**Scope:** production sizing, MVP/release scope, content pipeline, QA, telemetry, service operations and platform release.  
**Related source of truth:** `MASTER-PLAN-WORKING-DRAFT.md` sections 11–15 and AAA gap register.

## 1. Production principles
- Scope the game to a polished, complete two-player Android campaign before adding optional long-tail systems.
- Build one representative vertical slice before committing to total world size, content count, final quality targets or release date.
- Every content item has an owner, stable ID, dependencies, status, acceptance criteria and source/licence record.
- Avoid parallel competing plans. The master plan owns approved direction; this file owns production/QA/release detail.
- No feature is complete because a document describes it. Completion requires implementation evidence and tests.

## 2. Proposed vertical slice
A representative slice should include:
- one small outdoor region/settlement edge plus one interior dungeon;
- Mara and Adam with their core traversal and combat loops;
- one main quest, one side quest and one environmental puzzle;
- one ordinary enemy role and one mini-boss or boss prototype;
- a small NPC interaction/dialogue;
- a minimal loot/equipment/crafting loop;
- map/journal/HUD greybox;
- solo and two-device co-op session;
- save/load, disconnect/reconnect experiment;
- Android packaged build with profiling instrumentation.

The slice is for proving the integrated game loop and technical risk. It is not automatically the first public release.

## 3. MVP and release scope method
Do not set final content counts yet. Derive them from measured authoring time and playtest duration. Create three scope tiers:
- **Must ship:** core story arc, both protagonists viable, reliable solo, secure two-player co-op if co-op remains a release pillar, essential UI, save safety, accessibility baseline, tested Android performance and support path.
- **Should ship:** optional side quests, additional dungeons, richer NPC routines, additional enemy variants, broader codex and cosmetic options.
- **Could ship later:** post-game challenges, additional regions, New Game Plus, boss rematches, advanced weather, expanded faction simulation and other optional content.

The owner must explicitly decide whether co-op is required in the first public release or may follow later. This document does not make that product decision.

## 4. Content production templates
Create repeatable briefs for:
- Region: narrative purpose, map/greybox, traversal time, points of interest, streaming cells, NPCs, enemies, quests, lighting/audio, performance and QA.
- Quest: use `QUEST-NARRATIVE-PIPELINE.md`.
- Dungeon/puzzle: puzzle grammar, combat, navigation, hints, reset, co-op and save behaviour.
- Enemy: role, silhouette, perception, attack windows, hit volumes, animations, loot, performance and encounter tests.
- Boss: phase purpose, attack vocabulary, readable telegraphs, arena, solo/co-op viability, checkpoints and rewards.
- NPC: role, schedule/reaction tier, dialogue, services, quest state, animation and localisation.
- Cinematic: purpose, cast, camera, animation, audio, subtitles, skip and co-op synchronisation.
- Asset: use `BLENDER-ASSET-PIPELINE.md`; record licence/provenance and device budget.

## 5. Production workflow
1. Owner/design brief.
2. Research only if the feature is new, risky or existing evidence is stale.
3. Greybox or prototype the smallest playable version.
4. Review dependencies across narrative, world, combat, art, audio, UI, co-op and technical systems.
5. Implement in small vertical increments.
6. Automated tests and content validation.
7. Browser/device/network playtests as applicable.
8. Record defects and acceptance evidence.
9. Owner review for major creative/scope changes.
10. Update only affected source-of-truth documents.

## 6. Definition of done
A feature/content item must include:
- approved or explicitly provisional design state;
- stable ID and correct ownership/save semantics;
- complete implementation in intended runtime;
- no known blocker/softlock in its defined scope;
- automated tests where practical;
- device/network test where applicable;
- performance/memory impact recorded;
- accessibility/localisation/audio checks where relevant;
- asset/source/licence provenance;
- updated status and test evidence.

## 7. QA strategy
Test layers:
- Unit tests: deterministic rules, state transitions, economy, quest conditions and serialization.
- Integration tests: scene adapters, physics/hit volumes, save repository, asset loading and network authority.
- Browser automation: menu, core flow, UI, puzzles and regression.
- Android device tests: touch, lifecycle, orientation, memory, thermal behaviour, audio, loading and long sessions.
- Two-device network tests: latency, jitter, packet loss, reconnect, server restart, duplicate event prevention and save recovery.
- Content QA: missing dialogue keys, invalid references, unreachable objectives, broken markers, missing assets and puzzle softlocks.
- Accessibility QA: text scale, contrast, captions, controls, reduced motion and assist settings.
- Playtest QA: observation notes, completion rates, confusion points and qualitative feedback.

## 8. Device compatibility matrix
Select representative low-, mid- and high-capability Android devices after reviewing target audience and actual availability. Record OS, chipset/GPU, RAM, display ratio, WebView version, thermal state and test build hash. Test:
- cold and warm start;
- loading and scene transitions;
- sustained 30–60 minute session;
- battery/temperature and frame pacing;
- memory growth and recovery;
- app background/resume and process death;
- network change and reconnect;
- graphics profile adaptation.

Do not claim universal FPS or compatibility from one device.

## 9. Telemetry and privacy
Candidate minimum diagnostics, only with transparent policy and appropriate consent:
- crash and fatal error reports;
- frame-time/performance summaries;
- load failures and memory pressure;
- quest/scene completion failures;
- network disconnect/reconnect and latency buckets;
- save/migration failures.

Avoid collecting chat, voice, precise location or unnecessary personal data. Define retention, access, deletion, regional legal requirements and opt-out before release. Never log invite secrets, authentication tokens or sensitive player content.

## 10. Backend operations and service reliability
If online co-op ships:
- monitor server health, room counts, latency, error rates and save-write failures;
- define backup/restore and schema migration procedures;
- protect invitations/authentication with expiry, rate limits and revocation;
- define abuse reporting/support route appropriate to private two-player sessions;
- estimate hosting, bandwidth, storage and relay costs;
- define incident response, maintenance messaging and version compatibility;
- do not promise uptime until the infrastructure and service model exist.

## 11. Release readiness
Before a public release:
- production signing/build pipeline and reproducible artifact;
- store listing, age/content rating and required declarations;
- privacy policy, terms, support contact and data-retention policy;
- crash/performance thresholds and known-issues review;
- save migration and rollback strategy;
- update compatibility and minimum supported Android/WebView;
- restore purchases only if a purchase model is selected;
- staged rollout, monitoring and rollback/stop criteria;
- final owner acceptance on representative devices and two-player network.

## 12. Commercial model and post-game
Commercial model is undecided: premium, free demo, early access or another format. Do not implement monetisation, subscriptions, ads or paid power until the owner selects a model and platform/legal implications are reviewed.

Post-story is also undecided. Candidate options: remaining quests/discoveries, optional dungeons, challenge encounters, boss rematches, chapter replay or New Game Plus. Select only if they improve the intended campaign and can be supported.

## 13. Acceptance criteria
- A vertical slice demonstrates the complete loop end-to-end.
- Content scope and authoring effort are measured rather than guessed.
- Automated, Android and network test evidence is recorded.
- Save and update migrations have recovery procedures.
- Crash, performance and service monitoring are operational if required.
- Release model and store/legal obligations are explicitly decided.
- No feature is described as shipped without a build/test artifact.

## 14. Open decisions
First-release co-op requirement, campaign length, region/quest/dungeon/enemy/boss counts, release model, post-game scope, supported Android baseline, telemetry provider and backend hosting budget remain open.

## 15. AAA references
- Horizon Forbidden West production/world design: https://blog.playstation.com/2021/11/22/horizon-forbidden-west-an-authentic-world/
- God of War Ragnarök accessibility and QA considerations: https://www.playstation.com/en-sk/games/god-of-war-ragnarok/accessibility/
- The Witcher 3 living-world production talk: https://www.gamedeveloper.com/design/video-the-living-world-of-i-the-witcher-3-the-wild-hunt-i-
- Android performance and thermal guidance: https://developer.android.com/games/optimize/adpf

These references inform production discipline; team size, budgets and content volume must be VELMORA-specific.


## GPT-6.3 implementation navigation
- Start from `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md`; do not load the entire repository for this domain task.
- This file owns detailed planning for its named domain. The master plan owns cross-domain direction and approved decisions; do not copy this full specification into another document.
- Read related documents only when the current task crosses a real dependency: `BLENDER-ASSET-PIPELINE.md`, `ARCHITECTURE.md`, `PERFORMANCE-RESEARCH.md`, `TESTING.md`, `TEST_RESULTS.md`.
- Treat every feature in this document as a candidate until GPT-6.3 selects it for a scoped milestone. Record status as PROPOSED, PLANNED, IN PROGRESS, IMPLEMENTED or VERIFIED. Do not claim implementation from documentation alone.
- Implement the smallest coherent part that advances the playable game. Preserve existing working systems, test the affected path, update `PROJECT_STATUS.md` and `TEST_RESULTS.md` only with actual evidence, and leave one precise next action.

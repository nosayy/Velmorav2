# VELMORA V2 — Quest & Narrative Production Plan

**Status:** PROPOSED — GPT-6.3 may evaluate, refine and select the necessary parts autonomously; owner approval is reserved for product-defining or irreversible decisions. This document is design guidance, not a requirement to implement every listed feature. Nothing in this document is approved canon or implemented merely because it is specified here.  
**Scope:** quest structure, dialogue, narrative delivery, cinematics, VO, localisation and story-state integration.  
**Related source of truth:** `MASTER-PLAN-WORKING-DRAFT.md` sections 3, 4, 8 and AAA gap register. This file owns detailed quest/narrative workflow; do not duplicate it in the master.

## 1. Design goals
- Every main quest advances the central mystery, protagonist relationship, region identity or a meaningful combination.
- Side quests reveal local people, history, factions or consequences; avoid filler tasks whose only purpose is travel or repeated combat.
- Player choices must be legible. If a choice has no meaningful consequence, present it as dialogue flavour rather than a false branching promise.
- Story delivery must work in solo and two-player co-op without requiring voice chat.
- The mobile presentation must support readable dialogue, subtitles, pause/resume and safe skip behaviour.

## 2. Quest taxonomy
Proposed categories:
- Main story quest: advances the central narrative and campaign gates.
- Companion/protagonist quest: develops Mara, Adam or their relationship.
- Regional side quest: local people, history, threats or settlement consequences.
- Faction quest: Meridian or other future factions, if retained in final world design.
- Discovery quest: begins through a location, object, inscription or environmental clue.
- Dungeon/temple quest: ties exploration, puzzle logic, combat and lore together.
- Repeatable world activity: optional systemic activity; must not be used to pad the main campaign.

Do not create a quest category unless it has distinct player-facing behaviour or reward rules.

## 3. Standard quest data contract
Each quest asset should define:
- stable `quest_id`, title key, summary key, category, recommended region/difficulty band and content version;
- prerequisites: quest flags, region access, discovered clues, faction state and optional character/CO-OP requirements;
- stages/objectives with stable IDs, activation conditions, completion conditions and clear player-facing text;
- optional branches and explicit choice consequences;
- failure, abandon, retry and reset policy where applicable;
- reward definitions split into personal rewards and host-world campaign rewards;
- markers, map visibility, journal state and hint policy;
- save checkpoints and idempotent event IDs;
- solo behaviour, co-op eligibility, late-join policy and guest participation rules;
- dialogue/cinematic references, localisation keys, VO status and accessibility notes;
- QA cases and definition-of-done status.

Quest state should be data-driven and versioned. Do not scatter story flags across unrelated scene scripts. The quest system must be able to migrate old state safely.

## 4. Quest state model
Candidate states: locked, available, active, objective-complete, ready-to-turn-in, completed, failed, abandoned and suspended. Use only states needed by the actual game; avoid unnecessary state complexity.

Rules:
- State transitions are explicit and validated by the authoritative game/session owner.
- Objectives must be recoverable after reload and app interruption.
- Repeating an event or reconnecting must not duplicate XP, currency, items or quest completion.
- A quest must not softlock if an NPC moves, an enemy despawns, a player disconnects or an app is backgrounded.
- The journal must distinguish current objective, optional objectives, completed stages and failed/expired content.
- Quest markers must not reveal every secret automatically; use authored clue/reveal rules.

## 5. Dialogue and choice
- Use stable dialogue IDs and localisation keys, never hardcode player-facing text into gameplay logic.
- Define speaker, line, optional VO, expression/animation cue, camera intent, subtitle timing and allowed player responses.
- Dialogue choices must show enough context for the player to understand tone/intent without spoiling hidden outcomes.
- Store only choices that affect future state; do not persist inconsequential dialogue selections.
- Provide pause, skip and replay policy for cinematics/dialogue. Important story information must remain available through journal/codex or repeatable dialogue where appropriate.
- Avoid long unskippable sequences in a mobile co-op session.

## 6. Narrative cinematics and performance
- Create a cinematic brief for each major scene: purpose, participants, location, emotional beat, camera plan, gameplay transition, duration target and required assets.
- Decide which scenes are real-time in-engine, authored animation sequences or simple dialogue staging; choose the lowest-cost method that meets the dramatic need.
- Define interruption and reconnect behaviour. A cinematic must not leave the two players in different quest states.
- Facial animation, lip sync, body animation, camera blocking and audio are separate deliverables with explicit acceptance checks.
- Allow skip by a clear player policy; in co-op, define whether one player can skip, both must agree, or the scene uses a shared countdown. Do not assume one policy without testing.

## 7. Quest rewards and co-op semantics
- Apply owner-approved save rule: shared quest/world flags belong to host campaign; personal XP, character progression and eligible personal rewards belong to each player.
- Define eligibility per objective: present at start, present at completion, participated, or explicitly invited late.
- Unique keys and world-state objects belong to host campaign where required.
- A guest may record personal participation history without silently completing the same quest in their own campaign.
- All reward claims are idempotent by player/event ID.
- If one player is absent or disconnects during a quest, apply the session policy; never invent an alternate progression rule inside an individual quest.

## 8. Narrative onboarding
The opening should teach one concept at a time through the fiction:
1. movement and camera in a safe space;
2. basic interaction and environmental reading;
3. the first simple puzzle clue;
4. the chosen protagonist's core ability;
5. the first low-risk enemy encounter;
6. recovery/checkpoint behaviour;
7. quest journal and map;
8. co-op invitation and partner cues when the player is ready.

Do not front-load every control, menu or lore term. Tutorials should be replayable or discoverable later.

## 9. Production pipeline
1. Narrative brief and player purpose.
2. Quest one-page design and dependency map.
3. Greybox/playable objective flow.
4. Dialogue and choice script.
5. Environment, enemy, puzzle and reward dependencies.
6. Cinematic/VO/localisation requirements.
7. Implementation and save/CO-OP integration.
8. Functional, narrative, accessibility and mobile QA.
9. Owner review of major story beats and final acceptance.

## 10. Definition of done
A quest is complete only when:
- all objectives and branches can be reached or intentionally excluded;
- no softlocks occur on reload, death, disconnect or late join;
- quest flags and rewards save to the correct owner;
- dialogue, subtitles and audio cues are readable/audible;
- map/journal guidance is correct and secrets are not accidentally exposed;
- solo and co-op behaviour is verified on representative devices;
- localisation keys and content provenance are recorded.

## 11. Open decisions
Final canon, branching depth, dialogue volume, VO languages, cinematic frequency, co-op skip rule, quest count and post-game quest policy remain open. No branching-ending promise or full voice acting commitment is implied by this proposal.

## 12. AAA references
- Guerrilla Games / PlayStation — Horizon Forbidden West world and character production: https://blog.playstation.com/2021/11/22/horizon-forbidden-west-an-authentic-world/ and https://blog.playstation.com/2023/10/04/horizon-forbidden-west-complete-edition-arrives-oct-6-on-ps5-bringing-the-characters-to-life/
- Guerrilla Games developer spotlight: https://www.guerrilla-games.com/read/guerrilla-spotlight-Idris-Grey-MacChruiteir
- CD Projekt RED — The Witcher 3 living world, economy and progression: https://www.gamedeveloper.com/design/video-the-living-world-of-i-the-witcher-3-the-wild-hunt-i-

These sources inform cross-discipline practices; VELMORA's quest volume and cinematic ambition must remain Android/small-team realistic.


## GPT-6.3 implementation navigation
- Start from `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md`; do not load the entire repository for this domain task.
- This file owns detailed planning for its named domain. The master plan owns cross-domain direction and approved decisions; do not copy this full specification into another document.
- Read related documents only when the current task crosses a real dependency: `WORLD-EXPLORATION-PLAN.md`, `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md`, `UI-AUDIO-ACCESSIBILITY-PLAN.md`, `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md`, `PRODUCTION-QA-RELEASE-PLAN.md`.
- Treat every feature in this document as a candidate until GPT-6.3 selects it for a scoped milestone. Record status as PROPOSED, PLANNED, IN PROGRESS, IMPLEMENTED or VERIFIED. Do not claim implementation from documentation alone.
- Implement the smallest coherent part that advances the playable game. Preserve existing working systems, test the affected path, update `PROJECT_STATUS.md` and `TEST_RESULTS.md` only with actual evidence, and leave one precise next action.

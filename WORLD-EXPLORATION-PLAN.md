# VELMORA V2 — World Navigation, Exploration & Pacing Plan

**Status:** PROPOSED — GPT-6.3 may evaluate, refine and select the necessary parts autonomously; owner approval is reserved for product-defining or irreversible decisions. This document is design guidance, not a requirement to implement every listed feature.  
**Scope:** world geography, player navigation, exploration pacing, discovery, traversal routes, time/weather decisions and world activity density.  
**Related source of truth:** `MASTER-PLAN-WORKING-DRAFT.md` section 4 and AAA gap register. The existing `WORLD.md` is a record of the current catacomb prototype, not this future open-world design.

## 1. Core goals
- The player should understand where they are, what can be explored and why a location is interesting without being led by a constant stream of markers.
- Every major route should communicate direction through landmarks, terrain, architecture, light, sound or environmental storytelling.
- Exploration should reward curiosity with a discovery, story, useful resource, new route, puzzle, encounter or meaningful view.
- Region size must follow tested traversal time, content density, streaming and Android performance—not arbitrary square kilometres.
- Main path, optional branches and return routes must be visually and spatially legible.

## 2. Navigation UX
Proposed player tools:
- World/region map with discovered and undiscovered information separated.
- Compass or subtle directional indicator; avoid a permanent cluttered navigation bar.
- Quest objective indicator with optional guidance intensity.
- Player position, party member marker and important discovered landmarks.
- Map annotations for discovered points of interest, safe hubs, dungeons and active quest locations.
- Optional route guidance that can be reduced or disabled.
- Clear boundary feedback where a location is unavailable or dangerous.

Define map reveal rules: discovered by proximity, landmark observation, NPC information, map item, quest or cartographer. Do not reveal hidden rooms, secrets or all collectibles automatically.

## 3. Exploration loop
A repeatable exploration loop may be:
1. Notice a landmark, clue, sound, unusual structure or NPC rumour.
2. Choose a route and approach.
3. Read environmental clues and overcome traversal/puzzle/stealth/combat challenge.
4. Discover a payoff: story, route, resource, equipment, quest, view or new world knowledge.
5. Record the discovery in map/journal/codex where useful.
6. Return to a hub or continue deeper with a meaningful choice.

Not every discovery needs combat. Avoid repeated identical reward chests or map icons that turn exploration into checklist cleanup.

## 4. Geography and route design
For each region, create a region sheet containing:
- macro silhouette and boundary logic;
- main settlement, minor settlements, wilderness, ruins and dungeons;
- primary route, optional routes, loops and shortcuts;
- elevation/vertical traversal;
- landmarks visible from multiple distances;
- safe spaces and enemy territories;
- streaming cells/chunks and likely loading transitions;
- narrative purpose and quest dependencies;
- target traversal time and playtest evidence;
- co-op rendezvous and regroup points.

A region must greybox as a navigable place before high-detail art production. Test orientation and route clarity with no map first, then with the proposed map/compass.

## 5. Content density and pacing
Do not set a fixed number of activities per square kilometre before the first region test. Measure:
- time between meaningful discoveries;
- time spent traversing without decisions;
- main/side content ratio;
- frequency of combat, puzzle, story and quiet moments;
- optional branch detour and return time;
- frequency of repeated enemy/prop patterns;
- time to reach a safe hub or checkpoint.

Use a deliberate rhythm: quiet exploration, discovery, tension, encounter/puzzle, payoff and recovery. Vary rhythm by region and story beat.

## 6. Fast travel and transport
Fast travel is **undecided**. Evaluate only after route distances and traversal feel are tested.
If used:
- unlock only discovered/visited safe locations;
- require a safe state and no active combat or critical co-op interaction;
- explain whether both co-op players travel together or must agree;
- avoid bypassing a live quest encounter or breaking host-world state;
- preserve loading and world-state correctness.
Mounts/vehicles are not assumed and are out of initial scope unless the map proves they are needed.

## 7. World time, weather and environment
Choose one of three levels only after a vertical slice:
- Tier A: fixed authored time/weather per story region/mission.
- Tier B: limited ambient day/night and weather with visual/audio impact.
- Tier C: gameplay-reactive time/weather affecting NPC routines, visibility, stealth, wildlife and selected traversal.

Do not choose Tier C by default. It adds simulation, save, networking and mobile rendering cost. Any weather effect must preserve combat visibility, puzzle readability and navigation clarity. In co-op, time/weather state must be shared and deterministic enough for both clients.

## 8. NPC, wildlife and world reactivity
Define reaction tiers:
- Near-player important NPC: authored schedule and quest-aware state.
- Nearby ordinary NPC: small routine/state set, limited memory.
- Distant NPC: simplified or paused simulation.
- Wildlife: simple ecology/territory and readable flee/approach/predator behaviour.
- Factions: only track reputation and hostility where it changes access, dialogue, services or encounters.

For each systemic reaction, answer: what triggers it, what does the player observe, how long does it persist, does it save, does it affect co-op, and what is the performance cost? Avoid omniscient NPCs and expensive full-world simulation.

## 9. Discovery journal / codex
Candidate features:
- discovered locations and landmarks;
- Aetheri symbols and translated inscriptions;
- key characters/factions;
- creatures and enemy observations;
- puzzle clues and important story evidence;
- quest and expedition notes.

The codex must preserve mystery: it records what the protagonist actually learned, not hidden facts the player has not discovered. Keep entries short and searchable on mobile. Full codex remains optional pending narrative and UI value.

## 10. Environmental puzzle framework
A reusable puzzle brief should specify:
- player fantasy and intended learning;
- clue language and first readable hint;
- puzzle state machine and reset/undo;
- required tools/abilities and alternative accessibility path;
- failure feedback and hint ladder;
- solo solution and optional two-player cooperation;
- save/persistence and softlock recovery;
- interaction affordances, camera framing and mobile controls;
- QA cases for wrong inputs, interruption, reload and co-op desync.

Use the Owl Eye as a focused interpretive tool, not a universal answer button. Co-op puzzles should not require two players unless the solo mode has an equally satisfying solution.

## 11. Post-story exploration
Post-game content is undecided. Candidate low-cost options include unfinished side quests, remaining discoveries, optional dungeons and selected boss rematches. New Game Plus, procedural activities, large live-service loops and endless loot are not assumed.

## 12. Acceptance criteria
- Players can identify the main route and meaningful optional routes without excessive UI.
- Map/compass reveal only information the player has earned.
- Region greybox has measured traversal times and activity spacing.
- No softlocks in traversal, puzzle reset, map state or co-op regroup.
- Weather/time, if enabled, do not impair visibility or performance beyond measured budgets.
- Streaming boundaries do not cause visible world pop-in that breaks navigation.
- All map/journal state saves to the correct host world or personal discovery record by explicit rule.

## 13. AAA references
- Horizon Forbidden West living world and settlement identity: https://blog.playstation.com/2021/11/22/horizon-forbidden-west-an-authentic-world/
- The Witcher 3 world/environment production talk: https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Krzyscin_Building-the-World-of-The-Witcher-3-Wild-Hunt.pdf
- Elden Ring open-world pacing and design interview: https://blog.playstation.com/?p=359935
- Guerrilla environmental puzzle presentation: https://media.gdcvault.com/gdc2024/Slides/GDC%2Bslide%2Bpresentations/Wewerinke_Daniel_CreatingEnvironmentalPuzzles.pdf
- Rockstar RDR2 contextual NPC interaction: https://www.rockstargames.com/newswire/article/9k1248838o7545/Red-Dead-Redemption-2-VG247-Interview

References are design inputs, not commitments to AAA map scale or simulation complexity.


## GPT-6.3 implementation navigation
- Start from `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md`; do not load the entire repository for this domain task.
- This file owns detailed planning for its named domain. The master plan owns cross-domain direction and approved decisions; do not copy this full specification into another document.
- Read related documents only when the current task crosses a real dependency: `QUEST-NARRATIVE-PIPELINE.md`, `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md`, `UI-AUDIO-ACCESSIBILITY-PLAN.md`, `PRODUCTION-QA-RELEASE-PLAN.md`.
- Treat every feature in this document as a candidate until GPT-6.3 selects it for a scoped milestone. Record status as PROPOSED, PLANNED, IN PROGRESS, IMPLEMENTED or VERIFIED. Do not claim implementation from documentation alone.
- Implement the smallest coherent part that advances the playable game. Preserve existing working systems, test the affected path, update `PROJECT_STATUS.md` and `TEST_RESULTS.md` only with actual evidence, and leave one precise next action.

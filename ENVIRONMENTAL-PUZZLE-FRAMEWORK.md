# VELMORA V2 — Environmental Puzzle Framework

**Status:** PROPOSED — GPT-6.3 may evaluate, refine and select the necessary parts autonomously; owner approval is reserved for product-defining or irreversible decisions. This document is design guidance, not a requirement to implement every listed feature.  
**Scope:** reusable puzzle design and validation rules for temples, ruins and world interactions.  
**Related:** `WORLD-EXPLORATION-PLAN.md`, existing Owl Eye/temple prototype and `MASTER-PLAN-WORKING-DRAFT.md`.

## 1. Puzzle design goals
- Puzzles should express the ancient civilisation's design language and reinforce exploration/story.
- The player should be able to observe, hypothesise, act and understand feedback.
- Difficulty comes from interpretation, sequencing or spatial reasoning—not hidden pixel hunting or unclear touch controls.
- A puzzle should have a clear reset/recovery path and never permanently softlock a campaign.
- Co-op may enrich a puzzle but must not be required for mandatory progress unless a satisfying solo equivalent exists.

## 2. Reusable puzzle brief
Every puzzle should specify:
- stable puzzle ID and narrative purpose;
- location, player fantasy and intended learning;
- visible clue(s), environmental affordances and interaction range;
- state machine, valid transitions and success condition;
- failure feedback, reset/undo and checkpoint persistence;
- hint ladder from subtle clue to explicit assistance;
- Owl Eye role and limitations;
- solo solution and optional co-op contribution;
- accessibility settings and camera framing;
- asset, animation, sound and UI requirements;
- quest/world state effects and save owner;
- test cases for reload, interruption, invalid input and co-op desync.

## 3. Puzzle grammar
Potential building blocks: observe symbols, align/rotate, redirect light/energy, route water, activate sequence, balance/weight, move/position object, interpret audio/visual clue, operate mechanism. Combine a small number of known verbs; introduce new verbs with safe teaching moments.

## 4. Hint ladder
1. Environmental composition draws attention to relevant area.
2. Optional contextual hint points toward a clue type.
3. Owl Eye reveals an additional relationship or hidden symbol.
4. Journal records discovered information.
5. Explicit hint provides the next action without completing the puzzle automatically.

Hints should be optional and configurable. Avoid time pressure unless the puzzle explicitly teaches a readable timed mechanic.

## 5. Solo and co-op rules
- Mandatory puzzle progress always has a solo route.
- Co-op can divide observation, operation or timing tasks, but neither player should be locked out of meaningful participation.
- State transitions are authoritative and idempotent.
- If one player disconnects while holding/operating a mechanism, the puzzle enters a safe deterministic state.
- Puzzle state belongs to host campaign when it changes shared world progression; personal clue discovery can be recorded separately only if defined.
- Late joiners receive enough context to understand current state without revealing undiscovered secrets.

## 6. Accessibility and recovery
- Offer adjustable hint strength and timing leniency where appropriate.
- Make symbols distinguishable by shape/pattern, not colour alone.
- Provide audio and visual clue alternatives when clues are gameplay-critical.
- Allow reset from a known safe state.
- Never require a rapid sequence of tiny taps or pixel-perfect gestures on a phone.
- Camera framing must show relevant objects and avoid occlusion.

## 7. QA acceptance
- All puzzle states and transitions are reachable and reversible where intended.
- Wrong inputs produce understandable feedback.
- Reload/app interruption restores a valid state.
- No route can be permanently blocked by physics or an object falling out of reach.
- Solo and co-op solutions both work.
- Hint/accessibility settings do not break quest completion.
- Puzzle state and rewards are committed to the correct host world/player profile.
- Mobile controls and camera remain readable on supported aspect ratios.

## 8. AAA reference
Guerrilla Games GDC 2024 Relic Ruins environmental-puzzle presentation: https://media.gdcvault.com/gdc2024/Slides/GDC%2Bslide%2Bpresentations/Wewerinke_Daniel_CreatingEnvironmentalPuzzles.pdf

The reference is used for environmental setup, player attraction, spatial layout and surprise—not to require every puzzle to be a large ruin.


## GPT-6.3 implementation navigation
- Start from `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md`; do not load the entire repository for this domain task.
- This file owns detailed planning for its named domain. The master plan owns cross-domain direction and approved decisions; do not copy this full specification into another document.
- Read related documents only when the current task crosses a real dependency: `WORLD-EXPLORATION-PLAN.md`, `QUEST-NARRATIVE-PIPELINE.md`, `UI-AUDIO-ACCESSIBILITY-PLAN.md`, `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md`.
- Treat every feature in this document as a candidate until GPT-6.3 selects it for a scoped milestone. Record status as PROPOSED, PLANNED, IN PROGRESS, IMPLEMENTED or VERIFIED. Do not claim implementation from documentation alone.
- Implement the smallest coherent part that advances the playable game. Preserve existing working systems, test the affected path, update `PROJECT_STATUS.md` and `TEST_RESULTS.md` only with actual evidence, and leave one precise next action.

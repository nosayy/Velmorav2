# VELMORA V2 — UI, Audio & Accessibility Plan

**Status:** PROPOSED — GPT-6.3 may evaluate, refine and select the necessary parts autonomously; owner approval is reserved for product-defining or irreversible decisions. This document is design guidance, not a requirement to implement every listed feature.  
**Scope:** whole-game UI/UX, information architecture, HUD, audio direction and accessibility.  
**Related specialist reference:** `MOBILE-COMBAT-CONTROLS.md` remains the detailed source for touch combat layout; this document defines the wider product experience and must not duplicate its button-level specification.

## 1. UX principles
- Design for landscape Android first, including safe areas, notches, varied aspect ratios and touch reach.
- Keep the number of simultaneous choices low. Prioritise clear hierarchy, large readable controls and reversible actions.
- Important information must not rely on colour alone, tiny text, audio alone or subtle visual effects.
- Provide consistent feedback for selection, interaction, success, failure, damage, loot, saving, connection state and errors.
- Preserve user settings per player profile, not in the host's campaign world.

## 2. Information architecture
Proposed top-level flows:
- Boot/loading and account/session state.
- Title screen: Continue, New/Select Campaign, Co-op, Settings, Credits.
- Campaign/save selection: two player-owned campaign slots, overwrite confirmation and save metadata.
- In-game HUD: health/recovery, stamina, active ability, ammunition/selected tool, objective hint, party state and interaction prompt.
- Map/navigation.
- Quest journal and optional codex.
- Inventory/equipment.
- Skills/progression.
- Crafting/upgrades.
- Vendors and transactions.
- Dialogue and cinematic controls.
- Co-op lobby, invite code, party status, reconnect and session close.
- Pause/settings/accessibility.
- Credits, legal, privacy and support.

Final screen count and exact menu labels are not approved. Use a navigation flow diagram and clickable greybox before implementing all screens.

## 3. HUD and information hierarchy
- Show only information relevant to the current mode; exploration HUD should be quieter than combat HUD.
- Keep quest text short and allow the player to open the full journal.
- Make health, stamina, ammo and active ability readable without covering enemies or puzzle clues.
- Display party member status and connection quality only when in co-op.
- Show saving/connection feedback without implying a save is complete before backend confirmation.
- Use consistent icons, labels, motion and sound; offer alternatives for colour/vision limitations.

## 4. Menus and interaction patterns
- Confirm destructive actions: overwrite campaign, delete save, abandon quest where irreversible, spend rare material and leave co-op session.
- Do not ask for confirmation on every harmless action.
- Transactions show item, cost, owned amount and result before commitment.
- Inventory overflow must present a safe choice; never silently destroy a quest item.
- Dialogue and cinematic controls must remain reachable with touch.
- Reconnect and error messages must explain what happened and what the player can do next.

## 5. Visual design system
Define reusable tokens for typography, spacing, colour, contrast, icon style, button states, panel hierarchy, animation timing and focus/selection states. Ensure:
- text scaling does not clip critical labels;
- icons have text/shape alternatives where ambiguity matters;
- critical warnings use icon + text + contrast, not colour alone;
- UI scales across phone/tablet aspect ratios;
- high-contrast and reduced-motion options are considered;
- interaction feedback remains visible in bright and dark scenes.

## 6. Accessibility
Candidate options, to be tested:
- UI/text scale and subtitle size/background;
- subtitle speaker labels and optional sound captions;
- contrast/high-contrast mode and colour-safe indicators;
- camera sensitivity, inversion and camera shake reduction;
- aim-assist strength and target lock assistance;
- hold/toggle options for aim and repeated actions;
- button size, opacity, placement and left-handed layout;
- vibration and screen effects on/off;
- reduced motion, flash/flicker reduction and motion blur control;
- puzzle hint intensity, timing leniency and optional navigation assistance;
- difficulty/assist presets that do not remove story access.

Do not promise a specific accessibility feature until it is designed, implemented and tested with affected players where possible. Accessibility should be considered during mechanic design, not added only at the end.

## 7. Audio direction
Define a coherent sound identity for each region and narrative layer:
- music themes for main story, exploration, tension, combat, boss and safe hubs;
- adaptive transitions with clear rules for entering/leaving combat and changing quest/story states;
- regional ambience: wind, water, wildlife, settlement activity, ancient mechanisms and weather;
- character movement, cloth, footsteps by surface, bow handling, melee weapons, impacts and enemy vocalisation;
- spatial audio cues for nearby threats, hidden mechanisms and off-screen co-op partner where useful;
- dialogue/VO mix, subtitles and fallback when voice is unavailable;
- audio ducking so dialogue and critical cues remain intelligible;
- mobile audio memory, streaming, compression and concurrency budgets.

Adaptive music must be authored from explicit game states/events; do not create an expensive custom audio engine if a small middleware/runtime solution is sufficient.

## 8. Audio accessibility and mix
- Subtitles for spoken story/dialogue; optional captions for meaningful non-speech cues.
- Adjustable dialogue/music/effects/ambience levels.
- Mono compatibility and clear critical cue mix.
- Visual alternatives for gameplay-critical audio cues.
- Avoid excessive loudness jumps between cinematics and gameplay.
- Test on phone speakers, headphones and low-volume conditions.

## 9. UI/audio production pipeline
1. UX flow and wireframe.
2. Greybox screen and touch test.
3. Visual design tokens and reusable components.
4. Interaction/state specification.
5. Audio brief and event/state map.
6. Implementation with accessibility settings.
7. Device matrix test for text, safe areas, audio and performance.
8. User playtest and owner review.

## 10. Acceptance criteria
- All critical flows are reachable and operable with touch.
- No destructive save/transaction action can happen accidentally.
- UI remains legible at supported resolutions and text sizes.
- Critical audio information has visual alternatives.
- Dialogue, captions and settings remain consistent after reload.
- HUD does not obscure combat targets or puzzle clues.
- UI and audio stay within measured memory/performance budgets.
- Co-op connection/session state is accurate and never falsely reports success.

## 11. Open decisions
Final visual style, fonts, screen layouts, audio middleware, VO languages, music scope, accessibility baseline and exact setting list remain proposed. Do not assume voice chat is required.

## 12. AAA references
- God of War Ragnarök official accessibility features: https://www.playstation.com/en-sk/games/god-of-war-ragnarok/accessibility/
- GDC — Breaking Barriers: Combat Accessibility in God of War Ragnarök: https://www.gdcvault.com/play/1028726/Breaking-Barriers-Combat-Accessibility-in
- Cyberpunk 2077 GDC — adaptive music/mix authoring: https://www.gdcvault.com/play/1034382/Mixing-Music-and-Mods-Cyberpunk

Use the principles at a scope appropriate to Android and a two-player campaign.


## GPT-6.3 implementation navigation
- Start from `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md`; do not load the entire repository for this domain task.
- This file owns detailed planning for its named domain. The master plan owns cross-domain direction and approved decisions; do not copy this full specification into another document.
- Read related documents only when the current task crosses a real dependency: `MOBILE-COMBAT-CONTROLS.md`, `QUEST-NARRATIVE-PIPELINE.md`, `WORLD-EXPLORATION-PLAN.md`, `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md`.
- Treat every feature in this document as a candidate until GPT-6.3 selects it for a scoped milestone. Record status as PROPOSED, PLANNED, IN PROGRESS, IMPLEMENTED or VERIFIED. Do not claim implementation from documentation alone.
- Implement the smallest coherent part that advances the playable game. Preserve existing working systems, test the affected path, update `PROJECT_STATUS.md` and `TEST_RESULTS.md` only with actual evidence, and leave one precise next action.

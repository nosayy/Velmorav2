# VELMORA V2 — Player Recovery, Difficulty & Co-op Experience Plan

**Status:** PROPOSED — GPT-6.3 may evaluate, refine and select the necessary parts autonomously; owner approval is reserved for product-defining or irreversible decisions. This document is design guidance, not a requirement to implement every listed feature.  
**Scope:** damage/recovery, death/downed state, difficulty, co-op collaboration and partner experience.  
**Related approved rule:** host owns campaign/world state; each player owns their character progression; two campaign slots per player.  
**Related specialist documents:** `COMBAT-RULES-PROTOTYPE.md`, `MOBILE-COMBAT-CONTROLS.md`, `MASTER-PLAN-WORKING-DRAFT.md` sections 6 and 8.

## 1. Player damage model
Define one authoritative damage pipeline:
1. Attack/action is requested.
2. Combat rules validate actor state, stamina/ammo, cooldown, range and target.
3. Hit volume/physics confirms contact during the active window.
4. Damage type and applicable defence/resistance are resolved.
5. Health, stagger/interrupt and status effects are applied.
6. Feedback, animation, audio, HUD and combat log react to the accepted result.
7. The result is committed/synchronised according to solo or server-authoritative co-op rules.

Animation visuals alone must never apply damage. Client-reported damage is never trusted in co-op.

## 2. Damage and status vocabulary
Potential types to evaluate:
- physical impact/cut;
- ranged/projectile;
- environmental hazard;
- Source/ancient energy effect.

Potential status effects: stagger, knockback, slow, burn/energy disruption or temporary impairment. Do not create a large resistance spreadsheet without clear enemy and player-facing meaning. Each effect must have readable telegraph, duration, counterplay and UI/audio cue.

## 3. Healing and consumables
Define:
- baseline recovery outside combat or at safe hubs;
- healing item types and use time/animation;
- interruption rules when hit;
- inventory limits and refill sources;
- whether healing is personal in co-op;
- boss/arena refill policy;
- accessibility option for use confirmation if accidental touch is likely.

Healing must not trivialise encounter design or force repetitive farming. Do not add hunger, thirst, durability decay or survival meters; these are outside current identity unless owner later requests them.

## 4. Downed, death and checkpoint recovery
Candidate model:
- Solo: defeat triggers a clear recovery choice or respawn at a safe checkpoint, with a transparent explanation of any lost temporary progress.
- Co-op: evaluate a downed/revive window before full defeat. A revive must expose both players to a tactical risk and must not be mandatory for every encounter.
- If both players are defeated, restore the latest safe shared checkpoint.
- Boss retry restores a fair encounter start state and must not duplicate or erase committed rewards.
- Never roll back already committed personal XP/rewards because a partner disconnected.
- Temporary enemy/encounter state may reset; permanent host world state follows committed checkpoint rules.

No death penalty, currency loss or item durability penalty is approved. Avoid punitive systems until tested and owner-approved.

## 5. Difficulty and accessibility assists
Candidate controls:
- enemy damage/health or aggression adjustments;
- timing leniency for selected dodge/parry/puzzle actions;
- aim assistance and target selection assistance;
- puzzle hint strength;
- reduced pressure from simultaneous enemies;
- optional navigation guidance.

Difficulty should preserve the identity of encounters and avoid simply multiplying health. If co-op difficulty adapts to two players, it must be deterministic and transparent; avoid silently scaling enemies mid-fight. Accessibility assists should be separate from challenge settings where possible.

## 6. Co-op collaboration features
Candidate features to evaluate in a two-player mobile context:
- clear partner marker, distance and state;
- contextual ping/mark system for locations, enemies and puzzle clues;
- a small set of emotes/quick messages; no voice chat dependency;
- shared interaction prompts and ownership rules;
- optional complementary puzzle roles with a solo-equivalent solution;
- revive/help interaction if downed state is approved;
- shared boss/encounter telegraphs that both players can read;
- regroup/teleport only at safe, explicit boundaries if required.

Do not add a full social network, guilds, public matchmaking or voice chat as assumed requirements.

## 7. Party distance, late join and quest eligibility
Define:
- maximum practical separation before warning and encounter/session restrictions;
- whether players can cross region boundaries independently;
- safe regroup behaviour that never teleports a player into danger;
- whether late join is allowed during exploration, boss fights, cinematics or quest stages;
- reward eligibility by presence/participation and objective state;
- behaviour if the guest disconnects during a puzzle or shared interaction.

These are open design decisions. Use explicit rules per activity where needed, not one global arbitrary distance number.

## 8. Solo parity
When only one player is present:
- no puzzle or story gate may require a missing human partner;
- the absent protagonist may appear in authored scenes or optional AI support only if deliberately designed;
- core abilities and story information must remain available;
- do not require a permanent companion AI until its cost and narrative value are established.

## 9. Disconnect and reconnect boundary
The host/guest disconnect proposal remains separate and unapproved. When adopted, it must define the fate of enemy attention, downed states, puzzle holds, cinematics, temporary loot and checkpoint writes. Do not allow a client to assume world authority after host loss.

## 10. Acceptance tests
- Solo and co-op health/damage/recovery state is deterministic.
- Healing cannot be duplicated or consumed without server confirmation.
- Downed/revive/death/respawn cannot duplicate rewards or softlock quests.
- Difficulty/assist changes do not break boss phases, puzzle logic or progression.
- Ping/partner markers remain readable and synchronized.
- Solo-equivalent puzzle path is verified for every mandatory co-op puzzle.
- Late join and disconnect rules are tested at each supported quest stage.
- Host-world and personal-profile save ownership remains intact.

## 11. Open decisions
Damage/status roster, healing economy, downed/revive policy, death consequences, difficulty presets, party separation, late join, quick communication and reconnect grace period remain proposed.

## 12. AAA references
- Horizon Forbidden West enemy readability and attack intent: https://blog.playstation.com/2021/12/06/horizon-forbidden-west-outsmart-your-enemies/
- God of War Ragnarök accessibility: https://www.playstation.com/en-sk/games/god-of-war-ragnarok/accessibility/
- GDC F.E.A.R. AI talk for tactical coordination principles: https://www.gdcvault.com/play/1013282/Three-States-and-a

These are references for fair combat and readable cooperation, not a requirement to copy their exact systems.


## GPT-6.3 implementation navigation
- Start from `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md`; do not load the entire repository for this domain task.
- This file owns detailed planning for its named domain. The master plan owns cross-domain direction and approved decisions; do not copy this full specification into another document.
- Read related documents only when the current task crosses a real dependency: `MOBILE-COMBAT-CONTROLS.md`, `COMBAT-RULES-PROTOTYPE.md`, `CRYPTBOUND-SENTINEL.md`, `QUEST-NARRATIVE-PIPELINE.md`, `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md`.
- Treat every feature in this document as a candidate until GPT-6.3 selects it for a scoped milestone. Record status as PROPOSED, PLANNED, IN PROGRESS, IMPLEMENTED or VERIFIED. Do not claim implementation from documentation alone.
- Implement the smallest coherent part that advances the playable game. Preserve existing working systems, test the affected path, update `PROJECT_STATUS.md` and `TEST_RESULTS.md` only with actual evidence, and leave one precise next action.

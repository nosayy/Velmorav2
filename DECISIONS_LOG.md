# DECISIONS LOG

This file records durable project decisions. Proposed story and gameplay details belong in the master plan with an explicit proposed status until approved.

## Approved project direction
1. VELMORA V2 is a story-driven third-person 3D open-world action RPG.
2. Android is the primary target platform.
3. The intended game supports solo play and online co-op for two players.
4. Mara Voss and Adam Kováč are the two playable protagonists.
5. The existing catacomb opening is preserved as part of the game and as a technical foundation; it is not the whole intended world.
6. Existing useful character assets, rigs, animations, physics, movement, camera, touch controls and functional gameplay systems must be preserved unless an audit demonstrates a reason to change them.
7. Combat Lab is optional. It is not a mandatory development stage; systems may be implemented and integrated directly into the main game.
8. GPT-6.3 is expected to act as the primary technical designer/implementer in the handoff workflow. The project owner reviews and approves important creative and scope decisions and tests on real devices.
9. Development must be incremental, evidence-based and token-efficient. Avoid repeated audits/research unless requirements, technology or evidence change.
10. The master game plan is intended to become the single source of truth. The status, decisions and test files are short operational records, not competing plans.

## Required engineering principles
- Preserve the current runtime and stable systems until measurements justify a change.
- Android performance must be measured on physical devices over sustained sessions; do not infer it from desktop/browser tests.
- Co-op is not considered verified until tested between two real devices, including reconnect/disconnect scenarios.
- Every feature must be labelled planned, in progress, implemented or verified with evidence.

## Open decisions
- Final story, lore, names and chapter structure.
- World regions, geography, traversal and content scope.
- RPG progression, combat balance, loot, crafting and economy.
- Final RPG balance: attributes, XP curve, skill nodes/respec, itemisation, crafting, economy and loot.
- Co-op disconnect/reconnect grace period and host migration policy.
- Shared resource and one-off world reward distribution in co-op.
- Network/server architecture and production backend selection.
- Android packaging/runtime and rendering backend.
- Supported device tiers and measured performance budgets.
- MVP/release scope and post-launch plan.


## Technical research — provisional recommendations (2026-12-29)
These are recommendations for experiments, not approved technology lock-ins:
1. Test Capacitor first as the lowest-disruption Android packaging route for the current Three.js web runtime. A WebView wrapper is not a native renderer and must pass physical-device performance/lifecycle tests.
2. Keep the current Three.js WebGL2 renderer for the first packaged vertical slice. WebGPU migration is deferred because current custom shader code may require material/post-processing rewrites and the target WebView/device support must be measured.
3. Prototype Colyseus first for real-time authoritative rooms because the game client is JavaScript and the project needs only two-player sessions; compare Nakama if account, storage and broader backend features are required early.
4. Move invitation validation and authoritative progression/combat/loot state to a backend. A client-created PeerJS room code and client-to-client state replication are prototype-only and are not secure invite/server-authoritative co-op.
5. No production backend, Android packaging or renderer migration is approved until the relevant vertical-slice acceptance tests pass.


## Co-op progression policy — owner-approved core; disconnect details remain proposed
1. **APPROVED:** Host owns the selected campaign/world save; shared world and quest flags persist only to that campaign.
2. **APPROVED:** Each player owns their character profile and retains their own XP, skills, equipment, inventory and eligible personal rewards.
3. **APPROVED:** Guest participation in the host's campaign does not silently unlock the guest's own campaign.
4. **APPROVED ENGINEERING REQUIREMENT:** Backend reward claims must be idempotent and keyed by player/event to prevent duplicate rewards on retries.
5. Proposed first-release behaviour: guest disconnect permits host to continue while the absent character is non-interactive and protected; host disconnect pauses the shared session for both players. No host migration in the first release. On timeout, guest returns to their own campaign with committed personal progression; host resumes the latest committed world checkpoint.
6. **APPROVED:** Two campaign save slots per player; preserve existing prototype save compatibility until migration tests pass.
7. Guest/host disconnect handling, reconnect grace period and no-host-migration policy remain proposed and require separate review.


## RPG progression research — design proposals only (2026-12-29)

The working draft now proposes a player-owned character progression model with separate Mara/Adam trees, tangible skill effects, compact attributes, character-identity-driven equipment, authored key rewards, controlled loot, crafting as a complement to exploration, and idempotent co-op personal rewards.

Research basis:
- BioWare official design update: https://blog.bioware.com/2023/02/23/bioware-community-update-all-by-design/
- Guerrilla / PlayStation official Horizon Forbidden West skill and equipment discussion: https://blog.playstation.com/2021/10/25/horizon-forbidden-west-master-aloys-new-abilities/
- CD Projekt Red Witcher 3 living-world GDC session overview: https://www.gamedeveloper.com/design/video-the-living-world-of-i-the-witcher-3-the-wild-hunt-i-

These sources inform principles only. No XP values, max level, attribute formulas, drop rates, rarity tiers, crafting costs or final skill nodes are approved by this entry.


## Combat and enemy-design proposals — 2026-12-29

The master draft now summarises encounter composition, boss principles, co-op combat authority and validation gates. Detailed input, adapter, rules and Sentinel specifications remain in their specialist documents; they are referenced rather than copied to reduce drift.

AAA/technical research:
- Guerrilla Games, Horizon Forbidden West enemy clarity, telegraphs and perception: https://blog.playstation.com/2021/12/06/horizon-forbidden-west-outsmart-your-enemies/
- Guerrilla Games, machine weak points and tactical approaches: https://blog.playstation.com/2021/11/08/rebuilding-the-awe-inspiring-machines-of-horizon-forbidden-west/
- GDC, Three States and a Plan: The AI of F.E.A.R.: https://www.gdcvault.com/play/1013282/Three-States-and-a
- GDC, Evolving Combat in God of War: https://www.youtube.com/watch?v=hE5tWF-Ou2k

**Existing prototype discrepancy (not a design decision):** generic enemy health in `src/combat/combat-state.js` is 60; `CRYPTBOUND-SENTINEL.md` lists 100 for the Sentinel. Both remain prototype values pending explicit enemy configuration and playtesting. No code or balance values were changed.


## AAA comparison gap audit — 2026-12-29

A cross-reference review was recorded in the master draft. Sources include Guerrilla's official Horizon Forbidden West combat, living-world and character-production articles; GDC sessions on Witcher 3 economy/progression and Cyberpunk 2077 adaptive audio; FromSoftware's Elden Ring open-world pacing interview; Santa Monica Studio's God of War Ragnarök accessibility material; Rockstar's RDR2 contextual NPC interaction interview; and Guerrilla's 2024 Relic Ruins environmental-puzzle slides.

The audit identifies missing or under-specified planning areas: quest/narrative pipeline, navigation and exploration pacing, onboarding/tutorials, whole-game UI/UX, audio, NPC/world reactivity, player recovery/difficulty, co-op collaboration, content-production scope, QA/telemetry/release operations, environmental puzzle framework, codex/discovery, post-story loop and commercial release model.

All are **proposed gaps to evaluate**, not approved feature commitments. The audit explicitly rejects copying AAA-scale features without a clear benefit and a realistic Android/co-op cost.

Also corrected a contradiction in master section 9.2: the old wording said the two-slot target was unapproved, despite the owner's explicit approval of two campaign slots per player in section 8.6. Section 9.2 now reflects the approved rule.


## AAA gap implementation plans created — 2026-12-29

Created six specialist planning documents on `docs/open-world-architecture`:
- `QUEST-NARRATIVE-PIPELINE.md`
- `WORLD-EXPLORATION-PLAN.md`
- `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md`
- `UI-AUDIO-ACCESSIBILITY-PLAN.md`
- `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md`
- `PRODUCTION-QA-RELEASE-PLAN.md`

The master draft now links these documents, expands the open-decision register and requires an integrated vertical slice before content scope is locked. All six documents are **PROPOSED**; their creation does not approve their features or claim implementation. No game code or runtime assets were changed and no runtime tests were run.


## GPT-6.3 implementation delegation — owner instruction (2026-12-29)

The owner explicitly delegated detailed planning and implementation of the first playable slice to GPT-6.3. GPT-6.3 is the primary technical designer/implementer and should autonomously choose work order, resolve ordinary reversible technical/design details, implement, integrate, test and maintain project documentation. Do not block on routine approval or ask the owner to design the vertical slice. Seek owner input only for product identity, protagonist/core story direction, major scope/budget, commercial/monetisation, legal/privacy, credentials/payments, irreversible deletion/migration or conflict with an explicit approved decision.

The six specialist plans are guidance/proposals, not a requirement to implement every proposed feature. GPT-6.3 must choose a coherent, appropriately scoped game and defer low-value/high-cost systems. The handoff prompt and token-efficiency rules are in `GPT-6.3-IMPLEMENTATION-HANDOFF.md`.

## Gameplay references — owner instruction (2026-12-29)

**APPROVED workflow.** For new gameplay mechanics, check how comparable AAA games and mobile titles handle them using online sources. Record the relevant behaviour, source and the original VELMORA adaptation in the specialist document. Reuse an existing check when it answers the same question. Treat tuning and creative details as proposals unless separately approved. The first combat comparison is in [CRYPTBOUND-SENTINEL.md](CRYPTBOUND-SENTINEL.md).

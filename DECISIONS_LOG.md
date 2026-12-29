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
- Save ownership and progression rules for host and guest.
- Reconnect, host migration and network/server architecture.
- Android packaging/runtime and rendering backend.
- Supported device tiers and measured performance budgets.
- MVP/release scope and post-launch plan.

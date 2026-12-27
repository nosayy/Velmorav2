# Mechanics matrix — 2026-12-27
Static audit working record, not runtime certification. See AUDIT-2026-12-27.md and AUDIT-INTEGRATION.md.
## World and asset follow-up
src/world/entities.js (51,156 characters, selected geometry and registration excerpts reviewed): four Z-range sectors; monolithic world builder combines geometry, colliders, interactions, hazards and visual state. Authored low passage, clue ledge, bridge abutments, winch, shelter and passage. Interactions largely gated by sequential milestone flags. Split into authored sector definitions and lifecycle, stable IDs and shared world state before expanding. Preserve collision/visual agreement. No exact usable area measurement yet.
ASSETS.md requires individual source, author, license, redistribution, modifications and budget records; listing is not approval. Full binary/license inventory still pending. No paid assets without owner approval.
src/player/animation.js (26,385 characters, first 11,000 inspected): Rocketbox retargeting and cached clips, horizontal pelvis motion removed to preserve Jolt authority, procedural expedition equipment. Preserve protagonist code reserved for separate work. NPCs require independent rigs/instances; do not assume new animation clips exist.
## Matrix
| Mechanic | Current static status | Redesign direction / dependency |
|---|---|---|
| Walk/run/jump/crouch | Present | Preserve, test input transitions |
| Mantle/ledge | Partial | Swept capsule clearance |
| Free climb/rappel | Missing | Authored anchors, safe exit, physics |
| Equipment | Basic inventory/scripted rope | Reusable tool interactions |
| Rescue | Text and panel sequence | Visible NPC, physical evacuation, alternate solutions |
| Patrol/awareness | Unintegrated prototype | Navigation, LOS, noise, host authority |
| Stealth/distraction | Missing gameplay | Cover, sound, bypass, contextual input |
| Defense/combat | Environmental damage only | Telegraph, dodge, recovery, optional combat |
| Puzzles | Four panel mechanisms | Physical cause/effect, reset, solo parity |
| Exploration | Narrow corridor, optional recorder | Branches, vertical routes, shortcuts, clues |
| Map | Fixed six landmarks | Data-driven discovery and route graph |
| Weather/audio | Basic rain and procedural sound | Indoor awareness, spatial cues |
| Saves/checkpoints | Linear local save | Stable IDs, branching, migration and backup |
| Co-op | Basic replication | NPC/object state, real network tests |
| Streaming | Visibility only | Resource ownership and sector lifecycle |
## Gate
All proposed mechanics require research, detailed chapter design and acceptance tests before implementation. Target 45 minutes of meaningful first-time play, not artificial padding. Actual map dimensions and encounter counts remain undecided. Runtime, complete asset inventory and full source coverage remain outstanding.

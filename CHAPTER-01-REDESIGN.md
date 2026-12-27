# Chapter 01 — Interrupted Expedition: redesign proposal
2026-12-27. Proposed design, not implemented or approved dimensions. Audit and research documents are prerequisites; outstanding runtime and asset checks remain open. Preserve Mara/Adam rigs, Jolt, static deployment, solo and two-player parity. No artificial waiting or mandatory kills.
## Spatial layout
Proposed bounding rectangle x=-160..160, z=-440..40 (320 x 480 m; 153600 m2, ~10.5x current bounding area, not walkable area). Terrain elevations and actual traversable area must be validated in blockout. North is negative Z. Existing assets reused only where appropriate. Eight authored sectors, shared boundary portals, terrain/collision seam tests. Keep paths compact and meaningful rather than filling rectangle with empty forest.
| Sector | Approximate center x,z | Playable footprint target | Connections |
|---|---|---|---|
| A expedition camp | 0,0 | 55x45m | B, optional lookout |
| B storm forest | -35,-65 | 95x75m | A,C,D via shortcut |
| C flood station | 35,-125 | 85x65m | B,D |
| D abandoned sawmill | -45,-195 | 100x85m | B,C,E |
| E ridge and quarry | 35,-260 | 100x80m | D,F |
| F gorge crossing | 0,-325 | 85x65m | E,G |
| G rockfall and shelter | -35,-385 | 85x65m | F,H |
| H underground intake | 10,-420 | 55x35m plus vertical interior | G, chapter exit |
Footprints approximate and may overlap at portals; not additive. Sector graph A-B-C-D-E-F-G-H with B-D reconnaissance shortcut (C rescue still required before leaving D), D forest bypass and E ridge/rope alternatives. Backtracking permitted after safe transitions. Stable world IDs, no coordinate-only quest completion.
## Main route and estimated first-time active play
A 4 min: storm aftermath, inspect camp, radio distress, choose gear, learn jump/mantle on safe obstacle, see distant sawmill and ridge. Optional log gives Ward timeline. Exit after distress location identified.
B 5 min: fallen trees, slippery bank, safe low passage, choose high trail or stream edge, locate flood station from landmarks. Optional lookout reveals patrol and shortcut. Teach lantern and safe rope anchor.
C 7 min: visible injured technician stranded by water; inspect flow, operate physical sluice and either secure ladder from above or reach side latch via ledge. Water changes route, not a mandatory timer. Assist NPC to safe platform; solo uses anchor, co-op partner can stabilize ladder. NPC reveals Ward's concealed warning and sawmill access. Reset recoverable; no unavoidable drowning.
D 8 min: observe two proposed patrols from overlook, cross yard via cover, divert attention using noisy machinery or throwable debris, or use forest bypass; optional close-range defense if detected. Obtain route evidence from office or exterior cache, not enemy loot. Patrol investigates last heard/seen position, limited chase, returns to route; no omniscience. Attack telegraph, range and obstruction recheck, dodge/retreat, no mandatory kill. Checkpoint before and after encounter.
E 6 min: climb authored ledges, choose ridge traverse or anchored rope descent to quarry, inspect geological markings, unlock return shortcut. Optional recorder changes later warning. Teach safe attachment, descent, detach and fallback recovery. No free-climb-any-surface promise.
F 6 min: damaged bridge, inspect counterweight and brake, move physical weight via cart or pulley, secure line and release bridge in correct state. Solo anchor replaces partner holding brake; co-op can coordinate. Collision follows actual safe bridge pose; prevent trapping and duplicate rewards.
G 5 min: rockfall warning through sound and visual cue, choose protected route, reach shelter, treat injury if needed, discover recorder evidence. Optional clue provides earlier warning, never required to survive. No repeated forced damage.
H 4 min: lantern-lit intake, physical water channel routing with visible flow, open passage, discover evidence of ancient pressure system and modern tampering, end chapter with player-controlled exit. Save completed chapter and allow safe exploration.
Total 45 min design estimate (4+5+7+8+6+6+5+4), not measured or enforced. Optional discoveries outside main estimate. Adjust content after blind playtests, never slow movement or add waits.
## Mechanic progression
Jump/mantle A -> B -> E; rope B -> C -> E -> F; environmental flow C -> H; observation B -> D -> G; stealth D; defense D optional; physical rescue C; physical object manipulation F. Equipment reusable and not consumed by scripted flags unless genuinely spent. Both protagonists equivalent.
## State and failure
Mission graph with prerequisites and alternative solution IDs, stable sector/anchor/NPC IDs, checkpoint snapshots of durable outcomes, reset transient pursuit/attack safely. Host validates distance, LOS, ownership, revision and prerequisites; guests cannot grant rewards or overwrite solo saves. Solo alternative for every mandatory action. Checkpoints on safe ground before/after major encounters. No irreversible softlocks; reset mechanisms without losing evidence. Preserve optional recorder narrative effect.
## Controls and presentation
One joystick, camera drag, two contextual slots. Manual jump and stealth intent retained; context priorities and hold semantics must be prototyped before approval. No permanent mechanic buttons. Spatial sound and accessible visual cues, SK/EN subtitles, readable landmarks and discovered map. Existing character animation work excluded; new NPC rigs separate. No unlicensed assets.
## Acceptance
Blockout all sectors before art; validate traversal/collision and route graph, both protagonists and all mandatory alternatives; enemy bypass, LOS, interrupted attacks and checkpoint recovery; real two-device co-op including reconnect; POCO sustained performance at suitable quality, 60 FPS target not guarantee; blind first-time playtests record active play, confusion, deaths and optional exploration. Proposed 35–55 min median acceptance band for main route subject to owner review. No chapter 2 until acceptance. Implementation sequence to be recorded separately.

# VELMORA V2 — mandatory AI development instructions

## Mission
Repository: nosayy/Velmorav2. Replace the existing SOLARIS: The Obsidian Vault arcade concept with VELMORA, an original cinematic third-person action adventure. Reference Tomb Raider (2013), Rise of the Tomb Raider and Uncharted for pacing, traversal, camera and environmental storytelling, never copy protected characters, maps, assets or stories. Target campaign 8–12 hours; first milestone is a polished 45-minute first chapter (one map with multiple sectors), not a finished campaign. Quality before feature count.

## Owner direction and continuity (highest priority)

- VELMORA is an actively developing game, not a finished product waiting for release approval. The current creative/technical direction starts at build 058 and supersedes earlier concepts, mechanics, roadmaps and acceptance assumptions that belong to the previous direction.
- Treat the current repository runtime and the owner's latest explicit decisions as the source of truth. Do not revive, re-create, recommend or keep discussing features/content the owner deliberately removed from the old direction.
- Historical audit files, old build notes and older roadmap sections are reference-only. Before using one, verify that its subject still exists in the current build and is relevant to the post-058 direction. If not, mark it superseded rather than making it a blocker.
- Continue development in coherent, verified steps. A release/production gate must not be misread as a blanket prohibition on all ongoing development; only enforce a gate when it is relevant to the current feature and still approved by the owner.
- The owner may be interrupted by ChatGPT usage limits. After every coherent change, record the exact commit, changed files, verified test evidence, unresolved issue and next concrete action in DEVELOPMENT-STATUS.md so work can resume without repeating settled discussions or audits.
- If a specific detail of the post-058 direction is not documented in current source or owner decisions, inspect the latest code and ask only one necessary clarification rather than filling the gap with an old plan.

## Working context
Active runtime: index.html → src/core/bootstrap.js and modular src tree; root SOLARIS scripts are legacy. Existing GDD, ROADMAP, ARCHITECTURE, TESTING and asset license records remain authoritative. Read relevant records and source before edits; reuse existing research and decisions.

## Game design
Original science/mysticism/survival story, two selectable protagonists, connected natural environments (forests, mountains, caves, ruins), alternate routes, environmental storytelling, cinematic sequences, meaningful puzzles, occasional combat, stealth, balanced survival, equipment, inventory, skills, side activities, checkpoints and persistent campaign. No floating platform obstacle course, mandatory score/time chase, collectible gate as entire campaign, repetitive filler or instant victory. Map revealed by exploration. Slovak and English localization and eventual voice acting; adjustable navigation, optional hardcore, unlockable equipment/clothing, live 3D menu, free exploration and New Game+ as later milestones. Exact chapter counts and story details require approval.

## Visuals and animation
Realistic art direction within mobile WebGL budgets. Use licensed original or third-party GLB/glTF assets, skeletal rigs, animation clips, PBR albedo/normal/roughness/AO, natural vegetation, irregular terrain, rocks, architecture, atmospheric fog, water, wind, rain, dynamic shadows and cinematic lighting. No primitive characters or placeholder geometry presented as final art; no excessive bloom. Verify licenses and attribution; never invent asset URLs. Animation state machine, blend transitions, speed matching, foot/hand IK where feasible. Idle, walk, jog, run, sprint, turns, jump, land, hard landing, ledge grab, mantle, climb, crouch, crawl, squeeze, balance, swim, rope and object interactions. Physical movement must match animation; no teleporting through obstacles.

## Camera and Smart Controls
Smooth third-person shoulder camera, collision sweep, aim zoom, traversal framing, adjustable sensitivity and optional shake. Android landscape first, PC/tablet/gamepad support. One movement joystick, camera drag, maximum TWO contextual gameplay action slots. No permanent button per mechanic. Preserve manual jump and manual stealth intent. Automatically crouch/crawl only in designated safe passages; rise only with verified clearance. Validate traversal geometry and safe landing before committing. Debug reset separate from gameplay.

## Architecture and physics
Static GitHub Pages, HTML/CSS/vanilla JS, pinned compatible Three.js and PeerJS CDN dependencies, no npm/bundler or mandatory application backend. Use ES modules where appropriate. Separate engine, renderer, physics, character, animation, camera, input, world streaming, interactions, combat, AI, inventory, quests, story, saves, networking, audio, UI and performance. Prefer Jolt WASM after validating static deployment; use one physics engine only, no parallel collision authority or Rapier restoration. Fixed timestep, capsule collider, slopes, friction, gravity, dynamic bodies and safe collision queries. Validate loading, error handling and relative paths.

## Co-op
Two-player online PeerJS; full solo campaign remains playable. Host-authoritative shared world, player interpolation, animation sync, puzzles, enemies, quest progression, revive, reconnect and snapshots. Validate message schema, bounds, sequence and duplicates. Test two actual clients, disconnect/reconnect and state consistency. PeerJS signaling and NAT traversal may need external infrastructure/TURN; disclose limitations, never claim universal connectivity. Versioned campaign saves, migration and recovery.

## Performance
Target POCO X7 Pro 12 GB RAM, stable 60 FPS at suitable settings; higher refresh optional. Low/Medium/High/Ultra/Extreme profiles, LOD, frustum culling, instancing, compressed textures, streaming, pooling, adaptive resolution. Measure frame times, memory and loading; never invent benchmark results. Validate desktop and mobile, touch cancellation, resize, background/resume.

## Roadmap and acceptance
1. Audit, design records, modular boot and physics.
2. Realistic rigged character and animation pipeline.
3. Natural locomotion, camera and Smart Controls.
4. Natural environment, lighting and asset pipeline.
5. Traversal and interactions.
6. Story-driven first location, cinematic opening, integrated tutorial, puzzle, danger, checkpoint and transition to next chapter.
7. Combat, inventory, quests and save progression.
8. Co-op integration and two-client tests.
9. Optimization, regression tests and deployment checks.
10. Expand campaign in coherent chapters.
First chapter should target 45 minutes of meaningful gameplay, measured in playtests, not padded. Do not claim AAA parity or a complete campaign before evidence.

## Mandatory execution loop
1. Inspect current branch, CI, relevant source and existing plans once per coherent block. Read AUDIT.md and DEVELOPMENT-STATUS.md; resolve P0 and Gate 0 first.
2. Implement the largest feasible verified gameplay block; preserve working features and approved constraints. Research comparable mechanics only when existing research is insufficient.
3. Run available automated gameplay, physics, animation, camera, mission, co-op, performance and regression checks. Use actual browser playtests and screenshots when available; static checks are not runtime proof.
4. Diagnose and fix independently. After two failed attempts at the same issue, change diagnostic approach rather than repeating it. Do not shift automatable testing to the owner.
5. Verify changes before integration; report actual evidence and unavailable checks. Never invent tests, commits, deployments or benchmarks. Use Instant-compatible tools where possible.
6. Commit coherent changes safely and record exact progress, evidence, blockers and next action in DEVELOPMENT-STATUS.md. Resume from that state without redundant audits or plans.

## Current gates
Read relevant AUDIT-2026-12-27.md, AUDIT-INTEGRATION.md, MECHANICS-MATRIX.md, GAMEPLAY-RESEARCH.md, CHAPTER-01-REDESIGN.md and IMPLEMENTATION-PLAN.md. Current implementation plan supersedes historical sequences. Finish Gate 0 before gameplay changes; no new chapter before Chapter 01 runtime acceptance. Preserve Rocketbox protagonist rig, movement and animation reserved for separate work; coordinate interfaces without modifying reserved work. Jolt is sole physics authority, no silent fallback. Chapter 01: one map, eight proposed sectors and 320 × 480 m proposed bounds subject to validation; target 45 minutes measured in playtests, no filler or artificial slowing. Never overwrite newer owner changes. Temporary assets must be clearly labeled; no unverified asset URLs.

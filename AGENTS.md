# VELMORA V2 — mandatory AI development instructions

## Mission
Repository: nosayy/Velmorav2. Replace the existing SOLARIS: The Obsidian Vault arcade concept with VELMORA, an original cinematic third-person action adventure. Reference Tomb Raider (2013), Rise of the Tomb Raider and Uncharted for pacing, traversal, camera and environmental storytelling, never copy protected characters, maps, assets or stories. Target campaign 8–12 hours; first milestone is a polished 45-minute first chapter (one map with multiple sectors), not a finished campaign. Quality before feature count.

## Audit before edits
Read this file, README, all source files and existing design/test records. Historical SOLARIS entry point loaded root scripts; current active entry point is index.html -> src/core/bootstrap.js and modular src tree. Do not confuse legacy files with active runtime. Historical game had three hearts, three seals, twelve relics, timer, replay screen, five action buttons, procedural character and magical disc/tether/bridges. These are legacy arcade mechanics, not the desired design. Preserve useful camera, collision, material and networking code only where verified. game.js and world.js are oversized; split responsibilities. Existing best-time/audio storage is not campaign persistence. Static review is not gameplay verification.
Create and maintain GDD.md, ROADMAP.md, ARCHITECTURE.md, TESTING.md and asset license manifest. Research comparable games before each mechanic, record decisions, do not repeatedly rediscover established requirements.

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

## Mandatory workflow
Work in largest feasible coherent blocks, but finish and verify dependencies before adding more mechanics. Inspect current branch, code and CI before editing. Preserve working features, use safe commits, document changes and tests, fix regressions, report actual completed work and blockers. Do not claim a test, commit or deployment happened without evidence. Do not merely recolor SOLARIS. Do not generate all mechanics as shallow placeholders. If a realistic asset is unavailable, record the blocker and use a clearly labeled temporary development asset only. Ask whether a change would feel natural in a modern cinematic adventure; if not, redesign it. Do not silently change approved design constraints.

## Current mandatory stabilization gate
Read AUDIT.md and DEVELOPMENT-STATUS.md before any change. Resolve documented P0 issues first; preserve existing Rocketbox rig/animation pipeline and Jolt. No new chapters until first chapter runtime acceptance. Update status with evidence, not assumptions. Read all design documents as relevant; never overwrite newer owner changes. Do not silently fall back from Jolt in release.

## Chapter 01 redesign gate (2026-12-27)
Read AUDIT-2026-12-27.md, AUDIT-INTEGRATION.md, MECHANICS-MATRIX.md, GAMEPLAY-RESEARCH.md, CHAPTER-01-REDESIGN.md and IMPLEMENTATION-PLAN.md. The latter defines current implementation order; older sequences are historical. Finish Gate 0 and record evidence before gameplay changes. Chapter 1 is one map targeting 45 minutes; entire campaign 8–12 hours. Proposed 320 x 480 m bounds and eight sectors require blockout validation. No filler, mandatory waiting or artificial slowing. Preserve protagonist rig, movement and animation reserved for separate work; coordinate necessary physics interfaces without altering reserved work. Record every block in DEVELOPMENT-STATUS.md.

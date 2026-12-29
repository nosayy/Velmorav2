# VELMORA V2

VELMORA V2 is a story-driven third-person 3D open-world action RPG. Android is the primary target. The intended game supports solo play and online co-op for two players, with Mara Voss and Adam Kováč as the playable protagonists.

## Current repository foundation

The repository contains an existing playable prototype and reusable technical foundations, including the catacomb opening, character assets and rigs, animation work, a Blender asset pipeline, Three.js runtime, Jolt physics, movement, camera and touch controls.

The catacomb prototype is a starting segment and a source of reusable work. It is **not** the complete target world. Open-world systems, full RPG progression, production Android packaging and two-player online co-op must not be described as complete unless implementation and tests prove that status.

## GPT-6.3 implementation handoff — start here

1. `GPT-6.3-IMPLEMENTATION-HANDOFF.md` — copy-ready prompt, read order, document routing, autonomy and token-efficient workflow.
2. `AGENTS.md` — mandatory development rules.
3. `PROJECT_STATUS.md` — current state and exact next task.
4. Relevant approved entries in `DECISIONS_LOG.md`.
5. Relevant sections of `MASTER-PLAN-WORKING-DRAFT.md` and only the specialist plans needed for the task.
6. `TEST_RESULTS.md` — actual test evidence.

GPT-6.3 is expected to choose and implement the first coherent playable slice autonomously. Do not ask the owner to design ordinary technical details. The six specialist plans are scoped design references, not a command to implement every proposed feature.

## Documentation cleanup

Older root-level design files are being consolidated. Until that work is complete, files such as `GDD.md`, `WORLD.md`, `CHAPTERS.md`, `ROADMAP.md`, `IMPLEMENTATION-PLAN.md`, `STORY.md`, `COMBAT.md` and `COOP-DESIGN.md` are legacy snapshots or technical references. They must not override the VELMORA V2 direction in `AGENTS.md`. Preserve useful implementation facts, research evidence, asset provenance and test history until safely consolidated.

## Running the current prototype

GitHub Pages uses `index.html`, which redirects to `temple.html?menu=1`. The direct prototype entry point is `temple.html`.

Do not treat browser availability, CI success or a prototype scene as proof of Android release readiness, sustained mobile performance or working online co-op. Record the exact tests and devices used.

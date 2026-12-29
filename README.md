# VELMORA V2

VELMORA V2 is a story-driven third-person 3D open-world action RPG. Android is the primary target. The intended game supports solo play and online co-op for two players, with Mara Voss and Adam Kováč as the playable protagonists.

## Current repository foundation

The repository contains an existing playable prototype and reusable technical foundations, including the catacomb opening, character assets and rigs, animation work, a Blender asset pipeline, Three.js runtime, Jolt physics, movement, camera and touch controls.

The catacomb prototype is a starting segment and a source of reusable work. It is **not** the complete target world. Open-world systems, full RPG progression, production Android packaging and two-player online co-op must not be described as complete unless implementation and tests prove that status.

## Read this first

1. `AGENTS.md` — primary development rules and source-of-truth policy.
2. `PROJECT_STATUS.md` — current state and exact next task.
3. `DECISIONS_LOG.md` — approved durable decisions and unresolved choices.
4. `TEST_RESULTS.md` — tests actually executed and their results.
5. `MASTER-PLAN-WORKING-DRAFT.md` — consolidated working draft for review; not yet final or fully approved.
6. `VELMORA_V2_MASTER_GAME_PLAN.md` — final authoritative handoff specification; create only after planning and review are complete.

## Documentation cleanup

Older root-level design files are being consolidated. Until that work is complete, files such as `GDD.md`, `WORLD.md`, `CHAPTERS.md`, `ROADMAP.md`, `IMPLEMENTATION-PLAN.md`, `STORY.md`, `COMBAT.md` and `COOP-DESIGN.md` are legacy snapshots or technical references. They must not override the VELMORA V2 direction in `AGENTS.md`. Preserve useful implementation facts, research evidence, asset provenance and test history until safely consolidated.

## Running the current prototype

GitHub Pages uses `index.html`, which redirects to `temple.html?menu=1`. The direct prototype entry point is `temple.html`.

Do not treat browser availability, CI success or a prototype scene as proof of Android release readiness, sustained mobile performance or working online co-op. Record the exact tests and devices used.

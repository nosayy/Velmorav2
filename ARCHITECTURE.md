# Architecture and engineering contract

**Build 058**. index.html links to temple.html. Its seven ES modules under src/temple own a separate preview renderer, camera and scene. PhysicsWorld from src/physics uses Jolt for the same merged solid triangles as the renderer. Background vegetation and surface waves are visual only. No campaign writes. [Module boundaries and phase gates](design/TEMPLE-AUDIT.md).

See AGENTS.md. Static GitHub Pages; pinned compatible CDN modules, relative URLs, no bundler. Use one authoritative physics system (Jolt WASM preferred, validate initialization and browser compatibility before migration). Do not remove working legacy until replacement passes tests.
## Proposed module boundaries
src/core/{bootstrap,loop,config,events}; src/render/{renderer,lighting,assets,quality}; src/physics/{world,queries}; src/player/{controller,traversal,animation}; src/input/{router,touch,keyboard,gamepad}; src/camera/controller; src/world/{streaming,entities,interactions}; src/game/{quests,combat,inventory,story,checkpoints}; src/save/store; src/net/{transport,protocol,replication}; src/ui; src/audio. Actual filenames may vary if documented.
## Contracts
Simulation fixed timestep with bounded catch-up; render interpolation independent of simulation. Physics owns position; animation consumes movement and validated traversal state. Input produces intent, never directly teleports entities. Camera collision uses swept query, not sparse point samples alone. Context resolver ranks eligible actions, verifies distance, direction, clearance and landing. Only two gameplay action slots. Asset manager handles load failures, disposal, license metadata and progress.
## Persistence/network
Versioned saves with checkpoint ID, quest flags, inventory, world changes and player state; validate and recover corrupt saves. Host validates shared world events; snapshots and sequence IDs, duplicate rejection, reconnect resync, interpolation, bounded message sizes and rates. Do not promise connectivity without TURN tests.
## Deployment
Validate clean load on project subpath, CDN/WASM MIME/CORS, WebGL capability, offline/error messaging, mobile lifecycle. Record dependency versions and asset licenses. No secrets in client code.
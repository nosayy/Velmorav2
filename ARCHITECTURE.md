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
## 059 • Connected river

The same temple.html document owns the full river. journey.js drives two Catmull–Rom curves for position and target. The last part of the track adds an offset constrained by a Jolt sphere cast. A new selection retargets from the current point. Reduced motion skips the transit. The original state of the expedition remains outside this preview.

stone.js shares surface grids and rock profiles between sanctuary.js and ravine.js. The two beds share their seam at z = 22 m. world.js submits merged triangles to the existing PhysicsWorld. The render groups are culled independently of physics. spring.js models water curtains, droplets and spray, rosettes.js adds wind-driven vegetation, and haze.js integrates exponential height fog along the view ray of standard materials. The mirror uses a reduced selection of geometry on camera layer 1.

## 060 • Connected catacombs

The six camera stops share one renderer and one Jolt world. The outer track covers stations 0–3. The second spline covers stations 3–5 through the aperture, over the underground pool and up to the owl. The station drives the lift so reversing direction rewinds the same trajectory. The preview uses direct Jolt body transforms on the gate meshes. A gameplay mechanism with mass and contact response would need its own actuation and crush prevention. The preview never writes a campaign unlock.

relief.js loads the project GLBs. world.js retains only the lift's Jolt handles for motion and releases those handles before disposing the world. The shared floor seam is at z = −16. crypt.js builds the room, underwater bed, stalactites, lamps and ringed dais. flame.js renders emissive tongues of fire. water.js reuses the reflection target across the two pools. The stationary reflection is refreshed on elapsed animation time, capped at 5 Hz on Low and 10 Hz on High. The optional frame-meter.js measures local animation frame intervals with no telemetry.

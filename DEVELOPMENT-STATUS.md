# CURRENT DIRECTION · CATACOMBS ONLY · 2026-12-29

- Owner decision: retain the catacomb environment, existing playable character models/rigs, and mechanics authored for the catacomb scene. Remove the superseded expedition/camp/forest/sawmill/quarry/gorge campaign and its unrelated systems from the active game.
- The root `index.html` entry now redirects directly to `temple.html?hero=mara`; the previous root bootstrap/menu shell is no longer loaded from the normal game entry. Commit: `101371fbd039157126b4954ffbdedbdf1c03ee9b`.
- This is an entry-point cutover only, not a claim that all legacy files have been deleted or that the catacomb start is fully redesigned. The temple prototype currently owns its own scene, Jolt world, character controller, camera, touch controls and seal/tide/Owl mechanics.
- Immediate next work: move the actual gameplay spawn into the catacomb room and make its gate/visibility/checkpoint logic consistent; then inventory every legacy module by live imports, remove only the disconnected old campaign branch, and update stale plans/docs to the catacomb-only direction.
- Preserve the shared character assets/animation, player controller, camera, input, Jolt physics, and save/settings code where the temple runtime still uses them. Do not retain legacy content merely because old tests or old documentation refer to it.
- Verification: no automated tests or browser/device playtest were run for the redirect-only commit. Pages deployment and mobile behavior must be checked before claiming the cutover is live.

---

# Development status
Static audit: AUDIT.md. Imported modular prototype and human GLBs present. Runtime acceptance pending. Current priority: P0 physics/traversal and saves, then P1 animation/camera, networking and world visuals. No chapter expansion until first slice is playable end-to-end. Maintain this file with commit SHA, actual tests, device, known bugs and next task. Do not mark stages complete from syntax checks alone.

## Save stabilization
Commit b854bb7fd5cfa9a9c7eb105b64454327d016f011: preserve zero coordinates/yaw, reject non-finite numeric inputs, validate loaded yaw. Existing minimum saved health of 10 preserved. Static patch only; runtime round-trip, full schema validation and safe spawn checks remain pending. No animation or physics changes.

## Jolt initialization gate
Commit ac5c019b7887165ad4027f1d8c6f950141faa94f: failed Jolt initialization now throws to existing bootstrap error UI rather than entering fallback gameplay. Reload is the retry path. Legacy fallback code remains unreachable through normal initialization; removal and runtime tests pending. No changes to successful Jolt initialization, traversal or animation. Static inspection only.

## Traversal partial stabilization
Headroom checks now sample center plus eight perimeter rays; crouched jump requires successful standing capsule change. This is not a full capsule sweep. Runtime regression, slope tests, ledge/mantle sweep and animation verification remain pending.

## Ledge and camera query corrections
Commit 05f67415de2dd034b5a2820513003ebd7c67e0ad: require landing footprint within registered ledge, reuse headroom probes, offset grab by capsule radius plus clearance, permit camera collision distance below former 0.95m floor. Conservative box-based checks may reject narrow ledges; full swept capsule and camera runtime tests still pending.

## Camera stabilization
Commit d819e7b6b762cfeb1a8e3dc15ca7039f70eab76b: immediate collision retraction, exponential distance recovery and stance height blending; remove secondary position lag that could cross walls; suppress shake when obstructed. Runtime framing and jitter checks pending; single ray is not a full camera volume sweep. No cinematic override changes.

## Forest visual iteration
Commit 8f30f95c9fa6bc5e1f7b76f4fd5b59d5f9b0deaa: replace two cone meshes per tree with irregular layered instanced fir geometry and per-instance color variation. Interim procedural asset, not final realistic vegetation. Tree distribution changes due to seeded color sampling; screenshot, performance and runtime checks pending. Lighting unchanged.

## Weather iteration
Commit ac40c3a47ca76b199e8d41a1529c98d40cad1d38: replace rain points with slanted line segments, dynamic buffer and live preset draw counts, preserve weather fog multiplier on quality changes, allow zero rain opacity. Runtime visuals and FPS pending; no deployment verification.

## Camp shelter iteration
Commit a90f416d838eb656f9a94c8e5d472176f48f01a9: replace pyramid tent with closed A-frame canvas mesh and seams; align collider vertically to sampled terrain. Shelter remains non-enterable with conservative box collision; visual and gameplay tests pending. No new assets.

## Camp equipment and hearth
Commit 9c1d0b158a028c1ba5813c81a69581d50e2b9d96: detailed table and radio, original conservative table collider retained.
Commit b9c787d689102ef201d8ea59db28ce7ce83b2e92: irregular stone hearth, charred logs, animated procedural flame sprites; existing embers and practical light retained. Smoke not implemented. Runtime visuals and performance pending.

## Trail and water iteration
Commit 6f5901510cbd9ea75bc79e600f71b33dbe6088fd: instanced trail scree and irregular stepping-rock meshes, existing colliders retained.
Commit ac99c8e406c07a94365246a0b1e4fffc66718941: procedural tileable animated water normals, disable transmission pass, retain water planes and gameplay. Foam and physical current not implemented. Transparency ordering, visuals, runtime and performance pending.

## Gorge visual iteration
Commit 3fbf6090734c0d381baf51908883fe90909d8422: add 48 instanced decorative rock strata outside bridge corridor; bridge and terrain collision unchanged. Procedural scenery, no new licensed assets. Visual placement and runtime tests pending.

## QA builds 025-QA1–QA15
Local diagnostics, collision/ray overlays, movement warnings, campaign/save/network checks, 600-sample flight recorder and 19 isolated subsystem tests added. QA15 adds Node runner and GitHub Actions syntax/regression workflow (740d3fc016e016409b13e1209875c5d97438a318). CI result and mobile/two-client acceptance pending. No new chapters. Known limitations: no swept capsule acceptance, RTT unavailable, no full save recovery or automated browser playthrough.

## QA16
QA15 regression workflow run 52114430495 completed successfully. Added isolated deterministic input driver and two tests; not connected to live player or saves. New CI result pending.

## QA17
QA16 CI run 52114519183 succeeded. Opt-in ?qa=1 uses memory-backed SaveStore, disables host/join, starts fresh solo and injects deterministic movement. No live browser verification yet; normal campaign storage untouched by SaveStore in QA mode.

## QA20
QA19 CI run 52114806381 succeeded (26 module tests). Consolidated physics telemetry, deep-frozen report snapshots, exposed live tests and traversal checks, hid collision overlays outside gameplay. Mobile acceptance and QA20 CI pending.

## BUILD 026
QA20 device report: Extreme, camp, 60 FPS estimate, 319 samples over 5.7 s, p95 24.9 ms, worst 441.6 ms. Added compileAsync before menu with 8 s asynchronous timeout and diagnostics. Only currently visible scene materials and current lighting configuration are targeted; timeout cannot interrupt synchronous driver work. No device improvement or CI result verified yet. Swept capsule acceptance remains pending.

## BUILD 027
Original log retained nearby; interim irregular wood-material distant mesh switches at 51.75m outward / 38.25m inward. Ferns culled beyond 46m and restored within 38m. Existing collision and shadow proxies unchanged. Distance measured from player, not camera; visual transitions and device performance unverified. Authored textured reduced log LOD remains preferred.

## BUILD 028
HDRI/PMREM readiness is awaited before shader precompile (bounded asynchronous 5 s wait). Skip directional shadow refresh scheduling when shadows disabled; Extreme shadow cadence and lighting appearance unchanged. Late HDRI completion after timeout may still trigger compilation. No measured gain or runtime acceptance yet.

## BUILD 029
Deterministic terrain vertex tint patches and fir vertex shading added without new meshes, triangles or collision changes. Existing procedural trees remain interim assets, not final realistic vegetation. Vertex color shader variant and visual impact require device testing. No measured performance claim.

## BUILD 030
Compact default debug view and clipboard summary; full JSON export retained. Visibility changes reset frame clock and exclude transition from benchmark. Device acceptance: compare same camp/river route on Extreme for 60 seconds, inspect shaderWarmup, p95/p99, errors and full JSON if needed. CI and deployment pending.

## BUILD 031
Preserve positive vertical velocity in Jolt supported-state idle correction. Record last 32 raw support transitions with position, requested/actual vertical velocity and normal. This is a narrow defensive fix and diagnostic step; terrain contact oscillation root cause remains unverified. Existing StickToFloor settings unchanged. Mobile regression pending.

## BUILD 032
Chapter completion requires all six objective flags. Free exploration remains possible; incomplete chapter exit shows current objective. Two isolated quest regression tests added. Existing save restoration and co-op consistency still require separate validation. CI and runtime pending.

## BUILD 033
Locomotion animation, footsteps and replicated speed use measured horizontal displacement per fixed step, capped at 1.5x sprint speed to limit correction spikes. Teleport, downed and locked traversal reset measured speed. Physics velocity remains unchanged. Debug exposes both speeds. Visual transitions, wall contact and co-op acceptance pending.

## BUILD 034
Sector visibility hysteresis retains active groups for 8m beyond existing 42m activation margin; avoids repeated visibility toggles near boundaries, does not reduce baseline visibility radius. Debug records visible sectors and transition count. May retain extra geometry; performance benefit unverified. No asset unloading or collision changes.

## BUILD 035
Adaptive resolution recovery requires five consecutive fast samples (approximately 10 simulation seconds at existing 2 s cadence), threshold 16.9 ms to allow recovery at 60 Hz. Downscale unchanged. Debug counts adaptive changes. This targets resize oscillation only; long stall root cause and actual improvement unverified.

## BUILD 036
BUILD 035 CI run 52117068774 succeeded. Added three isolated tests for adaptive recovery, invalid timing and sector hysteresis. Compact report includes adaptive changes, streaming, contact transitions, measured/physics speed and CPU timing. Device benchmark pending: repeat Extreme camp-to-bridge route for at least 60 seconds; export full JSON. No runtime or deployment acceptance claimed.

## BUILD 037
Retain ten worst frame intervals for the session alongside twenty recent long frames; record sector, resolution scale, adaptive change count and renderer counters at detection. Report average FPS directly from benchmark window. No movement, animation or simulation changes. Worst-frame list is session-wide, not restricted to rolling benchmark window. Runtime and CI pending.

## BUILD 038
Share loaded texture sources across UV repeat variants using Texture.clone; preserve color-space separation and anisotropy in variant keys. Three.js can share GPU texture storage for identical sampler/upload settings. Failed texture loads recorded and retryable. No texture downsampling or movement changes. Actual memory savings depend on repeated URLs and renderer cache keys; unmeasured. CI/runtime pending.

## BUILD 042 · Interrupted Expedition · 2026-12-27
Base 02a9eac399c1684d1dba4f571558b85f9703988a passed the push regression. Consolidated 039–042 for one release. This is a playable chapter route. A 45-minute chapter or 20–30-minute first slice has not been demonstrated by a human playtest.

- Radio distress call, pump, ladder safety line, discharge, crossing, alternate forest routes, winch, animated bridge with delayed collision, staged rockfall, shelter log, water channels and walkable passage. Optional western recorder gives earlier warnings and alters the ending. T-2 and dialogue are provisional. Rescue is communicated through text and equipment, without an animated survivor or recorded voice.
- The previous log trigger started inside capsule contact. The authored zone now extends 40 cm farther at either end. Jolt's temporary return object previously aliased all 35 static body IDs in the route test. Each removable box now owns a distinct ID. No player or animation module changes.
- Continue uses the last eligible safe checkpoint and restores puzzle settings. Legacy saves keep coherent completed milestones. Old out-of-order flags are truncated at the first missing prerequisite. Completed campaigns resume in exploration.
- 42/42 module checks passed. Both browser routes reached chapter_done with all 14 flags, no reported runtime/listener/asset errors. Mara took one impact (68 health). Adam found the recorder and avoided the rockfall (100). See TESTING.md and PERFORMANCE-RESEARCH.md.
- Two browser contexts synchronized the memo, radio and reconnect via a local test message bridge. PeerJS with local signaling exchanged offers and answers but supplied no usable ICE candidates in this environment. Full real network and mobile playtests remain open. Hazards run locally and the partner simulation is not locked to cinematic timing.
- Remaining work includes first-time duration, real phone FPS/memory, complete playthrough in online co-op, art polish, swept ledge clearance and the separate movement/animation issue. No new chapter added.


## 2026-12-27 — Chapter 01 redesign handoff (work in progress)

The original playable campaign remains the baseline. The redesigned chapter is NOT playable end-to-end. Follow CHAPTER-01-REDESIGN.md and IMPLEMENTATION-PLAN.md; target ~45 minutes of meaningful first-time play, not artificial delays.

Implemented foundations, not accepted gameplay:
- chapter-layout.js: eight sectors, proposed 320 x 480 m bounds, corridors and first-slice anchors.
- terrain.js / terrain-mesh.js: shared terrain grid and Jolt mesh; terrain-lab.html is an isolated fixture, not campaign acceptance. Experimental ascent remains unverified; S01 open.
- mission-graph.js: branching prerequisites and alternative solutions; legacy projection only records confirmed radio progress.
- first-slice.js: camp/forest/station greybox, placeholder technician, visual water and progress synchronization (61a0e9e); Smart Controls adapter (de831a4), not called by bootstrap.
- first-slice-progress.js: mission interactions, revision, water state and restore validation (5f4b7ad, 1636abd).
- save/store.js: separate versioned first-slice slot (1ed5ee9), no automatic campaign integration.
- tests/run.mjs: first-slice tests added (e6858c6); verify actual CI results and test harness compatibility before claiming pass.
- guard-awareness.js: isolated patrol awareness prototype (ecddd5a); no enemy entities, navigation, combat or stealth integration.
- Input cancellation and checkpoint retry fixes previously passed automated regression; real device acceptance outstanding.

Exact next step: inspect current main, AGENTS.md, bootstrap.js, first-slice modules, mission graph API and CI. Fix any adapter/import/test defects first. Integrate a selectable development campaign path into bootstrap using existing renderer, Jolt, player, input, resolver and SaveStore; keep legacy campaign intact. Wire actual position and physics visibility, mission callbacks, fixed-step updates and host-only persistence. Do not equate anchor interaction with completed physical rescue. Implement physical ladder/latch, water effects, visible rescue and alternate traversable routes. Then browser-test both protagonists and routes before expanding to sawmill. Preserve protagonist rig/animations and two contextual action slots with manual jump. No new standalone lab expansion.

Outstanding: swept traversal/landing, camera clearance, independent NPC bodies, patrol/stealth/defense, rope traversal, remaining five sectors, resource lifecycle, real PeerJS co-op, asset license verification, POCO performance and blind playtime acceptance. Latest integration commits have not been runtime verified. Do not claim completion or FPS from static code.

## 2026-12-27 · Build 043 · playable solo development path A–C
Base b55edde. Select TEST in the menu or open ?chapter=station, choose a protagonist and start or continue. Default campaign and co-op stay on the original map. The preview uses bootstrap, shared fir geometry, Jolt terrain, controller, two contextual slots, SK/EN guidance and an isolated v2 save. Old prototype latch/ladder flags migrate to access only. Radio → high trail or ford → ladder deck or side latch → assist → guide the technician along the centre to the marked bank. The gate and ladder switch Jolt boxes with their visuals. The station foundation is level. The water lowers after access. Checkpoints follow the selected branch, including the platform during escort. No protagonist edits.
Local evidence in TESTING.md. Partial integration only. The forest and equipment are greybox, both switches currently open the same gate, the ladder is a horizontal deck and the technician is a temporary model on a scripted path. No independent NPC physics, climb animation, simulated fluid, fully authored river, final navigation map or preview multiplayer. The rest of the terrain has no playable objectives yet. No 45-minute claim.
Next: validate S01 swept clearance, support and camera through the high route with both characters, separate the latch and ladder approaches physically and improve escort recovery and independent NPC collision before sawmill integration. Real device, network, duration and final asset checks remain open.

## 2026-12-27 · Build 044 · forest traversal and station approaches
Base 545e786. The previous high-trail test went around the rock. A direct baseline jump cleared the old 1.15 m block without grabbing. The high route now requires reaching the top of a 3 m ledge. The ford passes a windfall with a designated crouch zone. Station choices now differ physically. The west winch deploys a deck with rails/rungs and opens only the central gap. The east latch is on a 2.85 m service ledge and releases all three flood panels. Both upper interactions require the correct elevation. Yellow edges indicate the approaches. Manual jump and the two action slots remain. No rig, animation or locomotion controller edits.
Jolt shape casts cover the standing capsule trajectory against static geometry and the camera sphere across shoulder and boom. Validate support and recheck motion every fixed step. Release on blocked motion or removed support and suppress instant re-grabs after dropping. Legacy and preview use the same traversal safety code. See TESTING.md.
Open work: dynamic NPC collision and escort recovery, real device camera and touch validation, character hand/foot alignment, physical water and ladder mechanics, patrol and sawmill. Preview remains solo, with scripted technician, provisional art and unmeasured duration.

## 2026-12-27 · Build 045 · physical technician and sawmill encounter
Base 1ee33fa. Main CI 52164945843 passed; fresh local baseline 100 checks and both 044 station paths passed. Preserved player rig, controller, Jolt, two context slots and original campaign.
- Technician and two sawmill guards are separate Jolt CharacterVirtual instances with engine-managed inner collision bodies. The rescue follows the player using bounded speed and Jolt contact queries instead of writing a visual Z coordinate. Completion requires the technician grounded on the dry approach. Checkpoint reload, manual checkpoint and respawn reset NPCs to coherent positions. Existing v2 preview saves remain compatible.
- Sector D is connected via the same terrain. Office interior, open workshop, cover stacks, exterior cache, generator, route markers and two patrols. Evidence can be acquired by either approach, with forest reconnaissance still permitted before rescue. Both outcomes survive save/reload.
- Patrols use existing GuardAwareness with field of view, Jolt static line-of-sight, crouched detection range, running noise and generator noise, bounded chase/search and return to patrol. Nearby visible chase suppresses the evidence prompt. No mandatory fight. NPC simulation is restricted by player distance. Existing generator audio bus used for a short mechanical effect.
- Both scripted A–D routes and separate collision/perception fixtures passed (TESTING.md). The terrain and buildings are greybox development assets, NPC visuals are placeholders. The guards use authored routes and local pursuit with simple blocked recovery, not a complete navigation mesh. They cannot attack/capture yet; no full combat, rope, fluid simulation, preview co-op, camera collision against moving NPCs, measured phone performance or 45-minute duration acceptance. Full physical mutual player/NPC dynamics and animation alignment remain open.
Next: improve patrol navigation and cover behavior, add optional telegraphed defense and route consequences, flesh out narrative and environment in D, then connect E (ridge/quarry) according to IMPLEMENTATION-PLAN.md. Keep release acceptance open.

## 2026-12-27 · Build 046 · sawmill navigation, defensive encounter and checkpoint
Base 3f47f71. Main regression 52166991093 succeeded; local baseline 107 checks passed. The two guards now plan around the same ground-obstacle boxes used to build the mill, using a conservative clearance margin and a precomputed corner visibility graph. Jolt still owns real motion, collisions and height; blocked movement triggers replanning rather than discarding awareness. No navmesh or dynamic-obstacle navigation claim.
- Optional close-range guard attacks: 0.9 s visible windup (raised arms, enlarged amber marker, localized guidance), then range/elevation/awareness/Jolt sight recheck and 18 HP damage only if still eligible. One windup at a time. Contextual slot A can deflect during the windup, staggering the attacker for 2.1 s; slot B remains manual jump. Retreat behind cover also avoids damage. No forced kill, new permanent button, weapon system, dodge animation, or protagonist rig/controller modifications.
- Reaching the safe mill approach after rescue persists a validated optional checkpoint flag in the existing isolated v2 snapshot. Save failure rolls back the checkpoint; older snapshots still load. Attack/patrol transient state resets on respawn; durable evidence remains. The current before/after spawn uses the same safe entry.
- Each evidence route provides distinct SK/EN narrative about the quarry, shown in a toast and retained in the journal. Both existing paths and legacy campaign passed. See TESTING.md for exact evidence.
- Remaining: full animation/audio polish, optional dodge locomotion, robust dynamic nav and cover selection, real touch/device balance, co-op and assets. Sector E not yet integrated: first build reusable physical rope attach/descent/release and safe authored ledges, then integrate ridge/quarry and geological markings. Chapter duration and release acceptance remain open.

## 2026-12-27 · Build 047 · ridge/quarry, reusable anchored rope
Base c38a8cc. GitHub regression 52176274260 succeeded and local baseline 120 checks passed. Sector E is now attached to the existing continuous chapter terrain. Three authored 3 m rock cuts lead to a 9 m summit, with a geological survey on the ridge, eastern stepped descent and an alternate short rope route down the south cliff. A flat development quarry area blends into the same sampled terrain; the visual rock boxes and Jolt static ledge boxes share dimensions. Existing sectors A–D and original campaign retained.
- Reusable RopeTraversal polyline: top/bottom support probes, anchor presence, full path clearance at attach, swept standing capsule every fixed-step segment, no corner cutting, bounded motion and no mid-air release. Vertical joystick intent controls both directions and releasing it pauses. Added only the active rope branch to traversal/controller, resolver and HUD; no change to normal locomotion parameters or Rocketbox rig/animation. Unused action slots are hidden only while attached; E/context A detaches on supported endpoints. A newly blocked path stops, can reverse when clear, or checkpoint recovery remains available.
- Both solutions require rescue and sawmill evidence. Ridge survey requires summit height. Quarry survey requires an actual top-to-bottom rope release; simply walking around the rock cannot award it. Return attachment from the bottom unlocks after successful descent and persists with the rope solution. The alternate checkpoint is selected by saved route, and the localized evidence is retained in the journal. In-progress rope position/transient traversal flags are intentionally not saved; reload uses the last safe checkpoint.
- Build 047 is verified in browser and actual Jolt fixtures, see TESTING.md. Rope is an authored taut kinematic path with physical collision queries, not a simulated flexible/swinging rope; visuals, body/hand alignment and rope animations are temporary/open. No real device, co-op ownership, physical rope load/anchor break simulation, final assets or 45-minute duration acceptance. Next: sector F damaged bridge with actual movable weight/brake/anchored pulley, state and collision validation; G rockfall/shelter later. E optional recorder and final quarry art remain open.

## 2026-12-28 · Build 048 · gorge and physical bridge mechanism
Base 79ad242. Main regression 52183092751 succeeded; fresh local baseline 130 checks passed. Sector F is connected to the same terrain: a deep gorge, rail-guided load, brake stand, pulley line/winch, lever, hinged deck with rails and end gates, and a far-bank story marker. The gorge floor is physically below the abyss recovery threshold, not a painted hole.
- Two mutually exclusive solutions use the same moving weight. Pin the brake, choose to accompany the cart along its rail or attach the pulley line and operate the winch, then release the deck when the load reaches the receiver. Leaving the cart/winch pauses movement. The collision shape and rendered box stay synchronized using Jolt BodyInterface pose updates; a box shape cast tests the rail load against world solids, opposing player occupancy stops travel, and an occupied/blocked hinge sweep stops deck motion. The deck and rails rotate with their actual collision bodies; protective gates open only at the horizontal locked pose. This is authored guided kinematic motion (static collider poses updated by the mechanism), not a force-driven motor, load-bearing cable, or balance simulation.
- Ordered grounded samples at near edge, middle and far edge plus the far-bank interaction are required for bridge mission credit. Approaching after E persists a validated bridge-entry checkpoint; unfinished puzzle state intentionally resets there. A completed cart/pulley solution restores weight, brake and deck in the locked pose at the far-bank checkpoint; durable route evidence persists. Original campaign and Smart Controls retained.
- Browser A–F routes, both solutions, actual Jolt fixtures, legacy regression and prior traversal/NPC/defense checks passed (TESTING.md). Wheel, cable, rail and bridge graphics are development meshes; hand/brake animations, spatial mechanism sound, dynamic constraint/cable forces, co-op ownership, physical phone performance and natural playtime remain open. Next: sector G rockfall/shelter with readable telegraph and optional recorder effect, then H intake and final chapter transition. No 45-minute acceptance claim.

## 2026-12-28 · Build 049 · rockfall, intake and chapter-one functional route
Base 773f11b; local baseline 145 checks. Added sectors G and H to the same 320 × 480 m development terrain, with protected western rockfall lane, exposed eastern alternative, roofed shelter, lower intake corridor and a physical gate.
- G: warning sound and blinking signal lamps precede three falling Jolt dynamic rigid bodies with gravity, collision and bounded per-rock proximity/impact damage. Optional recorder extends the warning lead from 2 to 3.5 seconds and is saved independently; survival does not require the recorder. Shelter requires arrival after the trigger on grounded feet; checkpoint resets transient hazard bodies without losing completed objectives.
- H: two independently operated valves divert the inlet and open the drain. The authored water/channel representation changes visibly; the real Jolt gate rises only after drainage, then grounded ordered crossing through the intake is required to read evidence. No simulation of fluid pressure or hydrodynamics. Separate explicit exit records chapter completion; the player can resume exploration from the modal or reopen the saved preview. Existing campaign storage is isolated.
- All eight sectors now connect as a playable single-player development blockout. Eleven mission milestones, both protagonists and prior branching routes are retained, with Smart Controls (no new permanent action buttons) and original Jolt physics. See TESTING.md for deterministic acceptance.
- Outstanding: realistic environments, lighting, animation, indoor camera/weather, richer environmental storytelling, optional recovery supplies, tuning readable hazards, physical device performance, meaningful additional content and natural 45-minute duration, cooperative ownership and real-device playtests. The recorder is currently located beyond the gorge (rather than the proposed earlier quarry discovery). No chapter 2 started; visual/animation pass remains separate. Current prototype uses temporary greybox geometry and logical flow, not final production art.

## 2026-12-28 · Build 050 · first ranged equipment
Base 29688f7. Optional field bow and target practice in the A–H solo preview. Both protagonists retain the unarmed route. Two contextual slots, aim camera, real Jolt cover and guard hits, temporary stagger, impact investigation, eight saved arrows, camp resupply. See COMBAT.md for controls and limitations. Original campaign and protagonist animation files unchanged. No final animation, projectile flight, device performance or duration acceptance.

## 2026-12-28 · Build 051 · arrow flight and guard health
Base 44512cc, regression 52253660681 passed. Solo preview A–H now simulates arrow flight and gravity with per-step Jolt rays. Two hits incapacitate a sawmill guard. Health persists separately for both guards. A new run restores their bodies. Checkpoint reset clears pending arrows and transient reactions. Ammunition is saved at release, damage at impact, so reloading in flight consumes the arrow. Old saves start with both guards healthy. Tracer and fall visuals are temporary. Hand animation, real phone feel, balance and co-op authority remain open.

## Build 052 · Close combat and alert sharing
Base d58a06e, regression 52254209817 passed. Added contextual unarmed strikes, directional dodge during windup, short guard recoil, camera and localized hit feedback, and nearby partner investigation. Bow and melee share persistent incapacitation. Removed the previous requirement that damage implies bow ownership. See COMBAT.md and TESTING.md. The dodge uses normal sprint movement, and melee has no dedicated protagonist animation yet. Existing rig and locomotion preserved. Solo preview only.

## Build 053 · Station hydraulics and bow draw
Base aa9a8d6, regression 52254773823 passed. Existing ladder and latch controls now use the campaign transfer logic with distinct targets, shared persistent water levels, contextual hints and a reset. Committed transfers save immediately. Earlier completed routes restore their corresponding balance. Partial setups resume at the station. Aiming builds draw with visible feedback, changing launch speed, reach and recovery. No map, asset or rig edits. The hydraulic model is a discrete instrument puzzle. Human difficulty, Android aiming and chapter duration remain unverified.

## Build 054 · Field supplies
Base 9b4582d. Solo A–H preview adds journal crafting, a delayed single-guard lure and optional save data. 214 Node checks and both local Chromium suites passed. No map or animation edits. Next test how often players choose each recipe and whether the four-second escape window works on touch.

## Build 054+ · Environment, Sawmill D Showcase, Rendering & Animation Pass (local workspace, no git commit)
Layered on Build 054 without changing mechanics rules, Jolt collider IDs/bounds, navigation obstacles, interaction anchors, save schema, Rocketbox rigs, Smart Controls (max 2 contextual action slots), or original campaign compatibility.

- Shared art & instancing (`src/world/slice-art.js`): shared unit geometries, Poly Haven 1K PBR hydration (`woodPlanks`, `mossyRock`, `rockWall`) + optional GLTF refs, procedural canvas textures (`SRGBColorSpace` albedo), animated tileable water ripple normal map (no transmission pass), emissive-only lanterns (no extra dynamic point lights), upgraded multi-part human silhouettes preserving `{ root, legs, arms, signal }` for `sawmill-encounter.js`, instanced log stacks, instanced fir groves (2 draw calls), boulders, ferns, and 36-peak distant horizon ring (1 draw call).
- Terrain (`src/world/terrain-mesh.js`): world-space `uv`, `uv1` (Three.js r170 AO), biome vertex colors across A–H, and async Poly Haven `forest_ground_04` PBR hydration. Vertices, indices, and Jolt `addTerrainMesh` collider unchanged.
- Sawmill D showcase (`src/world/sawmill.js`): detailed office (weathered siding, plinth, corrugated gable roof, porch duckboard, offset interior plank floor, framed windows, desk/ledger/lantern, map board), open cutting hall (timber posts on concrete piers, knee braces, rafters, sawdust pad, saw table with instanced rollers & hazard guard), detailed generator inside exact `1.6×1.2×1.1` collider, instanced cylindrical log stacks over hidden collider proxies, exterior cache, duckboard/gravel approach strips, instanced treeline + pines (replacing 22 meshes / 11 materials while retaining 11 solid `tree_trunk_*` boxes), boulders, ferns, trail stakes, and upgraded guard silhouettes. All exported coordinates, IDs, and `obstacles` preserved.
- Connected sectors A–H (`first-slice.js`, `quarry.js`, `gorge.js`, `chapter-end.js`): split into streamable sector sub-groups (`ch01_camp` … `ch01_underground_intake`), upgraded camp/forest/station props & animated `station_water_visual`, quarry cliff PBR/strata/piton frame/ridge conifers, gorge concrete/steel/hazard detailing + counterweight wheels + sleepers + animated canyon water + flanking rock buttresses (pre-allocated cable vectors), rockfall steel I-beam ribs/shelter roof/scree boulders, and intake steel ribs/bulkheads/flanged pipes/hazard gate/animated water channels.
- Streaming, weather & lighting (`slice-session.js`, `bootstrap.js`, `lighting.js`): registered all 8 sector groups with `WorldStreaming`, wired animated water ripple updates, passed `assets/quality/streaming` into `createSliceSession`, fixed `?chapter=station` storm weather progression (formerly tied to legacy Z range), tightened directional shadow frustum (`d = 28`, `far = 128`). Kept `?v=049` import suffix on `sawmill.js` to avoid duplicate ES module instances.
- Character animation (`src/player/animation.js`): clamped `safeDt` to `[0, 0.1]`, improved airborne and ledge/mantle pose blends, disabled zero-weight mixer actions to skip unused bone evaluations, and removed redundant full-tree `root.updateMatrixWorld(true)` per frame.
- Verified locally: `compile_applet`, `lint_applet`, `node --check` on all 11 edited/created files, `node tests/run.mjs` (214/214 PASS), and HTTP `200 OK` smoke checks via `restart_dev_server` on index, modified ES modules, both Rocketbox GLB models/animation packs, and all 4 Poly Haven diffuse textures.
- NOT RUN / open blockers: no `.git` directory in container (no commit/push/PR/CI performed); workspace has no local `node_modules` (`three`/`jolt-physics`) for `tests/*-physics.mjs`; no Chromium binary installed under `/home/appuser/.cache/ms-playwright/b` so `station-browser.cjs` / `chapter-browser.cjs` could not run; no physical Android FPS/memory measurement (POCO X7 Pro / Lenovo 8 GB tablet); no real PeerJS co-op or blind playtime acceptance.

## Build 054++ · Animation Clip Audit, Action Blends, Frame Budgets, Detail Culling & Gorge Grounding Fix
- **Real grounding bug fixed (`src/world/gorge.js`)**: Mathematical audit against `sampleChapterHeight` caught **5 floating boulders** in Sector F (rim boulders at `z = -313/-337/-336` sat 13–26 m above the chasm cut, and canyon monoliths sat 19.5 m above the `-22 m` floor). Relocated rim boulders onto verified flat rims (`z = -309/-341`, `y = 4.00`), rooted canyon monoliths into the `-22.00` chasm bed (center `y = -18.2`, rising naturally above water at `-19.5`), and added instanced cliff-rim conifer silhouettes along outer gorge shoulders (`x = ±42..44`). Also replaced hardcoded outer boulder Y values in `quarry.js` and `chapter-end.js` with `sampleChapterHeight`.
- **Animation clip coverage audit & missing-state blends (`src/player/animation-audit.js`, `src/player/animation.js`, `src/core/bootstrap.js`)**: Added full 27-state coverage matrix classifying every required state honestly as `native`, `blended`, or `missing` (exposed inside `getAnimationQA().coverage` for the Debug `Animácie` tab). Typical Rocketbox load (`idle`, `idle_look_around`, `stroll`, `walk`, `crouch_idle`, `work_table`): **6 native, 10 blended, 11 missing** (dedicated bow release, melee, deflect, hit react, crawl, hard landing, vertical ladder, swim, and skeletal GLBs for technician/guards remain explicitly flagged missing). Added blended `rope` traversal stance (timeScale matched to vertical velocity) and upper-body `aiming`/`bowDraw` stance preserving lower-body locomotion; wired `verticalSpeed`, `aiming`, and `bowDraw` from `bootstrap.js`.
- **Android frame budgets, detail culling & safe disposal (`src/render/budget.js`, `src/world/streaming.js`, `src/game/slice-session.js`, `src/ui/debug.js`)**: Added `FRAME_BUDGETS` (`low`: 100k tris / 80 calls; `high`: 200k tris / 120 calls; etc.), `evaluateFrameBudget(renderInfo, presetKey)` surfaced live in Debug `Stručný` & `Výkon` tabs, and `disposeObjectTree()` for safe shared-resource cleanup. Extended `WorldStreaming` with 2D distance culling + hysteresis (`registerDetail` / `updateDetails`), registered 6 fern/scree/edge-conifer groups (tighter range on `low`), and added `sliceSession.dispose()`.
- **Verified locally**: `compile_applet`, `lint_applet`, `node --check` on all 13 changed/created files, **233/233 PASS / 0 FAIL** in `node tests/run.mjs` (+19 new assertions covering animation audit honesty, detail hysteresis, walkable corridor slopes vs `48°` limit, finite anchor heights, and gorge boulder grounding), and HTTP `200 OK` on updated modules.
- **Still NOT RUN / open blockers**: Chromium headless suites (`station-browser.cjs`, `chapter-browser.cjs`), local Jolt physics fixtures (`tests/*-physics.mjs`), real Android FPS/memory/screenshots (POCO X7 Pro / Lenovo 8 GB tablet), final skeletal GLBs for NPCs & dedicated combat/rope/crawl mocap clips, and git commit/push/PR/CI (no `.git` directory).

## Build 054+++ · Full Asset/GLTF Check, Terrain Chunking, Low Fir LOD & Traversal/Route Verification
- **Zero-404 asset & GLTF integrity verified**: All **28/28** URLs in `CONFIG.assets` and all **21/21** internal `.gltf` buffer/texture URIs (`boulder_01`, `Lantern_01`, `Barrel_01`, `fern_02`, `dead_tree_trunk`) returned HTTP `200 OK` on port 3000 (`0` missing).
- **8-chunk visual terrain streaming (`src/world/terrain-mesh.js`, `src/world/streaming.js`, `src/game/slice-session.js`)**: Analytical budget check showed the single `76,800`-triangle terrain mesh consumed **77%** of the `Low` (`100k`) triangle budget by itself. Split the visual mesh into **8 seamless `9,600`-tri Z-band chunks** sharing the exact same vertex buffers (zero extra vertex memory, zero seams, manual per-chunk `boundingBox`/`boundingSphere` for tight frustum culling, exact full `76,800`-tri Jolt collider untouched). Registered via separate `WorldStreaming.registerChunk()` (`pad = 58` Low / `78` High+, hysteresis `10`) so far valley chunks cull cleanly without altering `activeSector` IDs.
- **Low-profile conifer LOD (`src/world/firs.js`, `slice-art.js`, `sawmill.js`, `first-slice.js`, `quarry.js`, `gorge.js`)**: Added `{ isLow }` option reducing trunk radial segments (`7 -> 5`) and foliage lathe segments (`15 -> 9`) on the `Low` profile while preserving `High+` silhouettes.
- **Traversal & patrol verification (`tests/run.mjs`)**: Verified `sawmill` guard 0 detour route around timber stack `[-44, -194]`, windfall clearance (`1.31 m` fits crouch `1.05 m`, blocks standing `1.76 m`), jump apex (`1.40 m`) / sprint reach (`2.61 m`), seamless 8-chunk index coverage, and `registerChunk` culling preserving `activeSector`.
- **Verified locally**: `compile_applet`, `lint_applet`, `node --check` on all 10 edited modules/tests, **238 PASS / 0 FAIL** in `node tests/run.mjs` (+5 new checks), and HTTP `200 OK` on updated modules.
- **Still NOT RUN / open blockers**: No Chromium binary found anywhere in `/usr`, `/opt`, or `/home/appuser/.cache`; no local `node_modules` for `tests/*-physics.mjs`; no physical Android FPS/memory/screenshots; no `.git` repository for commits/PR/CI.

## Build 054++++ · Sector C/G/H Storytelling, Camera Resume Hardening & Interior Lighting
- **Environmental storytelling & sightlines (`src/world/first-slice.js`, `src/world/chapter-end.js`)**:
  - Station C: added connected steel manifold piping, vertical risers, brass collars, and side feed pipes linking the sluice, west winch, and east service latch along the back wall (zero collision change).
  - Rockfall G: added hazard collars on warning posts, non-blocking older talus rubble along the exposed lane, and a hazard framing beam at the shelter entrance so safe vs. exposed zones read clearly without sound.
  - Intake H: added overhead intake header manifold dropping into both valves and a warm emissive exit lintel beacon above the final doorway.
- **Lighting & Android overdraw (`src/render/lighting.js`, `src/core/bootstrap.js`)**: Fixed preset-change bug where switching from `Low` to `High` inside an interior briefly re-enabled rain even when `weatherIntensity === 0`. Hid additive sun shafts on `Low` profile (reduces mobile fill-rate overdraw) and added `setInteriorFactor(cover)` driven by `bootstrap.js` to attenuate outdoor sun shafts smoothly inside Sawmill office, rockfall shelter, gallery, and underground intake H.
- **Camera hardening (`src/camera/controller.js`)**: Clamped `safeDt` to `[0, 0.1]` to prevent FOV/height jumps after tab background/resume, and widened strict shoulder/distance equality checks for shake suppression with `1e-4` float tolerance.
- **Verified locally**: `compile_applet`, `lint_applet`, `node --check` on all 5 changed modules, **238 PASS / 0 FAIL** in `node tests/run.mjs`, and HTTP `200 OK` on all updated modules.
- **Still NOT RUN / open blockers**: Chromium headless suites (`station-browser.cjs`, `chapter-browser.cjs`), Jolt physics fixtures (`tests/*-physics.mjs`), real Android FPS/memory/screenshots, skeletal GLB models for NPCs & missing mocap clips (11 flagged in `animation-audit.js`), and git commit/push/PR/CI (no `.git` directory).

## Build 054+++++ · Asset MD5 Audit, Preset Anisotropy Cap, Disposal Hardening & Android QA Guide
- **Manifest binary verification (`ASSET-AUDIT.md`, `ASSET-CATALOG.md`)**: Computed exact MD5 checksums and byte lengths for all **48/48** files in `public/assets/manifest.json` (`35,364,965` bytes, `0` missing, `0` mismatched). Documented the 3 non-manifest files (`manifest.json` + 2 prompt `.txt` files under `public/assets/aistudio/`) and noted the missing local `LICENSE` referenced by `public/assets/models/characters/CREDITS.md` (MIT `LICENSE-ROCKETBOX.md` is present).
- **Per-preset anisotropy & GPU memory safety (`src/render/assets.js`, `src/render/lighting.js`, `src/render/renderer.js`, `src/core/bootstrap.js`, `src/ui/debug.js`)**: Fixed `AssetManager` ignoring `CONFIG.qualityProfiles[preset].aniso` (previously forced up to `8x` even on `Low`). Added live `setAnisotropy(profile.aniso)` wired to `quality.onChange`, `_disposed` guards on async texture/HDRI loads, proper HDRI texture disposal in `AssetManager.dispose()`, async PMREM/envRT disposal guard in `lighting.js`, `shadowMap.needsUpdate = true` in `renderer.js` `applyQuality()`, and `assetStats` exposed in Debug `Svet` and `Výkon` tabs.
- **Android device QA guide (`TESTING.md`)**: Added repeatable POCO X7 Pro / Lenovo 8 GB tablet checklist mapped directly to live Debug panel fields (`frameBudget`, `assetStats`, `streamingQA.chunksVisible`, `animationQA.local.coverage`).
- **Verified locally**: `compile_applet`, `lint_applet`, `node --check` on all 6 changed files, **242 PASS / 0 FAIL** in `node tests/run.mjs` (+4 new checks), and HTTP `200 OK` on all 5 updated runtime modules.
- **Still NOT RUN / open blockers**: Chromium headless suites, Jolt physics fixtures, real Android FPS/memory/screenshots, independent upstream license/provenance review, skeletal GLBs for NPCs & 11 missing native mocap clips, and git commit/PR/CI (no `.git` directory).

## Build 054++++++ · Plan-Aligned Storytelling Pass (A, D, E, F)
- **Camp A (`src/world/first-slice.js`)**: Added compacted dirt ground apron (`polygonOffset`), duckboard runner, hanging shelter storm lantern (emissive only), storm-disturbed gear beside supply crate (jerrycan, knocked plank, rope drum), east-edge trailhead signpost (`3.2, -12.8`), and stone cairn (`2.2, -15.5`). Mathematically verified clear of bow shooting lane (`-3, -5 -> -3, -14`, `inLane: false`).
- **Sawmill D (`src/world/sawmill.js`)**: Connected generator (`-33, -188`) to saw table (`-33, -199`) with terrain-hugging armored power cable (`TubeGeometry`), yellow hazard cable ramp (`z = -193.5`), and steel junction box; added fuel jerrycan/oil drum tucked beside generator and strapped milled lumber shipping stack (`-25.1, -204.2`) reflecting timber workflow and recent guard presence (`2.8–4.0 m` clear of patrol routes).
- **Quarry E (`src/world/quarry.js`) & Gorge F (`src/world/gorge.js`)**: Added instanced steel piton grip brackets flanking climbing stripes in Quarry E so ledges read by shape as well as paint; added concrete bolted baseplates, brake collar, and brass guide-pulley sheave housing (`-11, -305.5`) linking winch stand to counterweight rail axis (verified `terrainY = 4.000`, `0.55 m` clear of moving cart).
- **Verified locally**: `compile_applet`, `lint_applet`, `node --check` on all 4 edited world modules, `node tests/run.mjs` (**242 PASS / 0 FAIL**), mathematical clearance/grounding audit, and HTTP `200 OK` on updated modules.
- **Still NOT RUN / open blockers**: Chromium browser suites, Jolt physics fixtures, real Android FPS/memory/screenshots, independent upstream license review, skeletal NPC GLBs & 11 missing native mocap clips, and git commit/PR/CI (no `.git` directory).

## Build 054+++++++ · Forest B Readability & Legacy Campaign Color/LOD Parity
- **Forest B (`src/world/first-slice.js`)**: Added terrain-hugging curved storm runoff creek (`forest_runoff_creek`, upward-facing CCW `BufferGeometry` sharing animated `palette.water` normal map) linking the windfall ford (`-9, -51`) to the wooden stream crossing (`-12, -85`), instanced creekbank cobbles (1 draw call), a route-choice fork marker post (`-10.5, -24.5`) before the high-ridge vs. creek split, a safe windfall exit sightline marker (`-6.9, -54.8`), exposed rocky ridge outcrops distinguishing the elevated western trail (~2 m above creek bed), and instanced B -> D exploration shortcut stakes (`-51, -92 -> -45, -152`). Zero collision/ID/anchor changes.
- **Legacy campaign (`src/world/entities.js`)**: Set `flameTexture.colorSpace = THREE.SRGBColorSpace` on campfire sprites for accurate ACES Filmic hue and passed `{ isLow: qualityManager.presetKey === 'low' }` into `firAssets()` so the original campaign also uses the reduced conifer geometry on `Low`.
- **Verified locally**: `compile_applet`, `lint_applet`, `node --check` on `first-slice.js` and `entities.js`, `node tests/run.mjs` (**242 PASS / 0 FAIL**), mathematical height/winding check, and HTTP `200 OK` on both updated modules.
- **Still NOT RUN / open blockers**: Chromium browser suites, Jolt physics fixtures, real Android FPS/memory/screenshots, independent upstream license review, skeletal NPC GLBs & 11 missing native mocap clips, and git commit/PR/CI (no `.git` directory).

## Build 054++++++++ · Real Visual Defect Fixes (Poly Haven GLTF Mounting, UVs, Ferns, Horizon, NPCs)
Prompted by honest user critique confirming the previous A–H visuals still read as primitive greybox rather than realistic adventure art. Audit of `src/world/slice-art.js` found 6 real defects and fixed them without changing Jolt colliders, nav obstacles, anchors, saves, or Smart Controls:
- **Mounted unused Poly Haven 1K GLTFs (`src/world/slice-art.js`, `first-slice.js`, `sawmill.js`)**: `Barrel_01` (2,682 tris) and `fern_02` (~6,232 tris total across 4 sub-meshes) were previously loaded into memory but never mounted anywhere in A–H. Added `attachRealGltf()` and mounted `Barrel_01` drums in Camp A (3), Station C (2), and Sawmill D (2, hiding cylinder fallback once hydrated), plus up to 8 real `fern_02` GLTF clusters per sector (skipped on `Low` to protect mobile budgets; tightened from 14 to 8 so a sector stays within ~50k worst-case fern tris). Heavy models (`boulder_01` 66,122 tris, `Lantern_01` 33,902 tris, `dead_tree_trunk` 101,802 tris) were deliberately not spammed for mobile budget.
- **Replaced upside-down cone ferns (`src/world/slice-art.js`)**: `buildInstancedFerns()` previously rendered inverted open-ended `ConeGeometry` funnels. Replaced with a 7-frond arched rosette geometry fallback paired with real `fern_02` hydration on non-`Low` profiles.
- **Replaced 36 pointy cone horizon peaks (`src/world/slice-art.js`)**: `buildChapterHorizon()` now builds a continuous 96-segment vertex-colored sculpted mountain ridge ring blending its base into valley mist (`#4c5d67` -> `#2d3b42`/`#52616a`).
- **Fixed Three.js r170 `aoMap` & wall UV stretching (`src/world/slice-art.js`, `first-slice.js`, `sawmill.js`)**: Added `uv1` to shared `UNIT_BOX`/`UNIT_CYL`/`UNIT_CYL_LOW` and added `makeTiledBox()` (real-world meter UVs + `uv1`) on Station C and Sawmill D office walls so Poly Haven textures stop stretching across large walls.
- **Upgraded NPC silhouettes (`src/world/slice-art.js`)**: Replaced blocky square `UNIT_BOX` torso/limbs/hands in `buildHumanSilhouette()` with tapered cylinders, spheres, and capsule boots while keeping the exact `{ root, legs, arms, signal }` contract. **Note:** NPCs remain interim non-skeletal figures until licensed rigged GLBs are imported.
- **Verified locally**: `compile_applet`, `lint_applet`, `node --check` on `slice-art.js`, `first-slice.js`, `sawmill.js`, `node tests/run.mjs` (**242 PASS / 0 FAIL**), and HTTP `200 OK` on all 3 edited modules.
- **Honest gap & NOT RUN**: Still far below Tomb Raider/Uncharted art quality — lacks skeletal rigged NPC GLBs, 11 native mocap clips, authored architectural 3D kits (replacing procedural walls/roofs), real browser screenshots (no Chromium in container), local Jolt fixtures (no `node_modules`), real Android FPS/memory profiling, and git commit/PR/CI (no `.git`).

## Build 055 · Foliage, Terrain Shader, PBR Maps, Valley Mist & Camp A Opening Vista
Major rendering pass targeting the biggest visual gaps without modifying Jolt colliders, anchors, navigation obstacles, save schema, Rocketbox rigs, or Smart Controls:
- **Spruce trees (`src/world/firs.js`)**: Replaced smooth zig-zag `LatheGeometry` cones with overlapping curved drooping **alpha-cutout spruce bough cards** (512×512 procedural needle/twig texture, vertex AO from dark trunk interior to sun-lit outer tips, `alphaTest: 0.38`, `DoubleSide`), tapered root-flared trunks with **furrowed bark diffuse + bump maps**, and subtle **GPU vertex wind sway** (still 2 `InstancedMesh` draw calls total, lighter whorl count on `Low`).
- **Terrain shader (`src/world/terrain-mesh.js`)**: Added `onBeforeCompile` GLSL on the visual terrain material (leaving exact Jolt `addTerrainMesh` collider untouched): anti-tiling macro/micro break-up over `forest_ground_04`, **slope-based layered rock strata blending** on steep faces, and **damp storm-wetness puddle sheen** lowering roughness in hollows (`uWetness`).
- **Paired PBR maps, water Fresnel, grass & grounding (`src/world/slice-art.js`)**: Added height-derived bump/roughness maps for corrugated metal, concrete formwork, woven canvas tarp, weathered steel/rust iron, and bark; upgraded `palette.water` with **linear-space Fresnel sky sheen** (`opaque_fragment`) and higher-res `256×256` dual-octave ripple normals (zero transmission pass); added **`buildInstancedGrass()`** (wind-swaying 3-card alpha-cutout wild grass tufts), **`makeContactShadow()`** radial grounding decals, **`buildCampfireAssembly()`** (charcoal bed, flickering additive flames, rising smoke, tight flickering amber `PointLight`), **`buildSteamEmitter()`**, and moss-topped stratified boulders (`vertexColors: true`).
- **Atmosphere & lighting (`src/render/lighting.js`)**: Tuned warm amber key (`2.35`, `shadow.radius = 2.8`) vs cool slate-blue `HemisphereLight`, boosted `environmentIntensity = 0.85`, and added **drifting low valley mist banks** plus **floating forest haze motes** (skipped on `Low`).
- **Hero Camp A, Forest B & Sawmill D (`src/world/first-slice.js`, `src/world/sawmill.js`, `src/game/slice-session.js`)**: Replaced Camp A flat slab tarp with sagging catenary canvas + ridge pole + staked guy-ropes, replaced plain orange sphere ember with animated flickering campfire light, mounted 1 hero close-up Poly Haven **`Lantern_01` GLTF** on the Camp A radio table (skipped on `Low`), rebuilt Forest B `forest_stream_crossing` with individual planks and rails, added Sawmill D generator exhaust steam puffs, added soft contact shadows beneath key props/technician/guards, scattered instanced grass tufts across Camp A / Forest B / Sawmill D, registered `camp_grass`, `forest_grass`, and `mill_grass` with `streaming.registerDetail`, and wired `art.update(dt, time)`.
- **Verified locally**: `compile_applet`, `lint_applet`, `node --check` on all 7 modified modules, `node tests/run.mjs` (**242 PASS / 0 FAIL**), and HTTP `200 OK` on all 7 modified modules.
- **Follow-up bug fix (`src/world/slice-art.js`)**: Replaced premature `palette.rock.clone()` inside `buildInstancedBoulders()` (which ran before async `palette.ready`, stripping real Poly Haven `mossy_rock` 1K PBR maps from every boulder and leaking cloned materials) with shared hydrated `palette.rockMoss`, and removed the unused 5.77 MB `boulder_01` GLTF fetch in the Chapter 1 preview palette (legacy `entities.js` unchanged). Re-verified `compile_applet`, `lint_applet`, `node --check`, `node tests/run.mjs` (**242 PASS / 0 FAIL**), and HTTP `200 OK`.
- **Still honest gap / NOT RUN**: Browser WebGL screenshots and real shader compile/FPS checks were NOT RUN (no Chromium binary in container, no physical Android device); final skeletal rigged NPC GLBs, 11 missing native mocap clips, and authored architectural 3D building kits remain open before AAA-level visual parity can be approached; no local `node_modules` for Jolt fixtures and no `.git` directory.

## Build 056 — Real Runtime QA JSON Analysis & Camp A Optimization (`2026-12-28`)
- **Real telemetry ingested**: `/public/assets/aistudio/velmora-qa-042-1798450600775_75f99829.json` (`Mara Voss`, `High`, `softwareRenderer: false`, portrait viewport `468×752`, `pixelRatio: 1.25`, `playSeconds: 71`). Note: **screenrecorder video was NOT attached / NOT present in workspace** — no video frames were reviewed.
- **Verified working on real GPU**: `runtimeErrors: []`, `listenerErrors: []`, `assetsFailed: []`, **`shaderWarmup: { status: "compiled", durationMs: 62, environment: "ready" }`** (all Build 055 custom `onBeforeCompile` shaders compiled cleanly on real hardware!), `42/42` in-game `selfTests` passed, `averageFps: 97.8` over `36.8 s` window (`p50: 8.3 ms`, `p95: 16.7 ms`, `worstMs: 25 ms`, `over33ms: 0`), `render: { calls: 55, triangles: 66214 }` in `ch01_storm_forest`, `chunksVisible: 3/8`, `detailVisible: 3/9`, `saveQA.status: "valid"`, `boneCount: 81`, `invalidBones: []`, `blockedEpisodes: 0`, `invalidSamples: 0`.
- **Real bottlenecks uncovered by telemetry**:
  1. `Lantern_01` GLTF cost **33,902 tris** (`30,830` body + `3,072` glass) — **51%** of the rendered `66,214`-tri forest frame and **>2×** all 56 spruce trees combined (`17,248` tris) — plus 3× 1K embedded textures (~16 MiB uncompressed RGBA).
  2. Early `ch01_camp` stalls: `t = 0.1 s` (`242` calls, `199k` tris, `73.9 ms`), `t = 1.3 s` (`230` calls, `203k` tris, `191.6 ms`), `t = 3.6 s` (`255` calls, `206k` tris, `66.7 ms`), `t = 15.3 s` (`116.6 ms`), `t = 32.2 s` (`116` calls, `205k` tris, `83.2 ms`).
  3. `gpuEstimate.estimatedRGBAColorMiB: 259.94 MiB` (`uniqueSources: 60`, `largestDimension: 2048`, uncompressed RGBA + mipmap estimate including 4 Poly Haven 1K PBR sets, Rocketbox embedded textures, GLTF textures, HalfFloat PMREM cube atlas, and procedural maps; `shadowMapSide: 2048`).
  4. Hardcoded stale `build: '042'` label in exported telemetry (`src/core/bootstrap.js`).
  5. `crouch_walk` during `t = 50.02..59.62` still reported `crouch_idle` (missing native clip; animation coverage honestly remains `6 native / 11 blended / 10 missing`).
  6. `jump_unconfirmed: 1` at `t = 40.73` after 20 rapid jump taps in 3.7 s (15+ while airborne; not altered in reserved controller).
- **Build 056 fixes applied & verified**:
  - Updated `src/core/bootstrap.js` telemetry `build` field from `'042'` to `'056'`.
  - Removed heavy `Lantern_01` GLTF fetch & Camp A mount (`src/world/slice-art.js`, `src/world/first-slice.js`), replaced with upgraded multi-part procedural brass storm lantern (~180 tris, cage ribs, collar, hood dome) — eliminating **33,902 tris** and ~16 MiB RGBA texture estimate per load.
  - Shared a single `UNIT_PLANE` geometry and cached `contactShadowMat` opacity variants in `makeContactShadow()` (with proper disposal in `palette.dispose()`).
  - Disposed temporary `MeshStandardMaterial` wrapper returned by `assetManager.loadPBRSet()` inside `loadTexInto()`.
  - Disabled redundant `castShadow` on Camp A `Barrel_01` clones (already grounded by contact shadows) and flush Forest B footbridge planks (`11` shadow-pass draw calls removed).
- **Verified locally**: `compile_applet` PASS, `lint_applet` PASS, `node --check` on modified modules OK, `node tests/run.mjs` (**242 PASS / 0 FAIL**). Re-run on device (landscape preferred) to confirm reduced Camp A draw calls, triangles, and texture estimate.

## Build 057 — Real Screenrecording Visual Audit & Major Fixes (`2026-12-28`)
- **Video reviewed**: `/public/assets/aistudio/1000013352-mensie_b7e2b4f9.mp4` (37 s mobile portrait `468×752`, HUD showed hardcoded `VELMORA · BUILD 054`).
- **Concrete defects seen directly in frames & fixed in Build 057**:
  1. **Floating beige cardboard square at Camp A (`0:02–0:06`)** — `src/game/field-bow.js`: bare box bow target replaced with grounded wooden A-frame archery stand (upright legs, angled rear braces, crossbar, X-bracing on back face, rim rails, weathered straw backing, matte rings); exact Jolt `bow_target` collider unchanged.
  2. **Glowing yellow square "breadcrumb" tiles along trail & inside stream (`0:00–0:36`)** — `src/world/first-slice.js`: removed floating `0xffbd53` `blazes`, replaced with grounded mossy stepping stones along dry trail edges (none inside wet creek). Softened `palette.yellowPaint` from neon `MeshBasicMaterial` to weathered ochre `MeshStandardMaterial`.
  3. **Two square cube blocks supporting fallen windfall log (`0:15–0:30`)** — `src/world/first-slice.js`: kept exact Jolt `ford_support_*` colliders (`visible: false`) and covered them with sculpted mossy boulder clusters + contact shadows; added broken dead branch stubs onto the windfall trunk.
  4. **Flat blue plastic ribbon stream with hard rectangular end caps (`0:13–0:36`)** — `src/world/slice-art.js` & `src/world/first-slice.js`: deepened `palette.water` to peat-slate alpine tint, added cross-stream UV bank-edge alpha feathering (`edgeFade`) and organic shoreline noise; replaced hard rectangular `stream` plane with curved tapered strip and tapered both ends of `forest_runoff_creek` into denser cobble banks.
  5. **Barren brown valley behind Camp A & flat rear shelter wall (`0:02–0:05`)** — `src/world/first-slice.js`: added structural rear timber framing behind `camp_shelter_back` and a perimeter spruce ring (`camp_fir`, 16 trees) inside `secCamp`.
  6. **Single stark flat gray mountain ridge (`0:03–0:04`)** — `src/world/slice-art.js`: upgraded `buildChapterHorizon()` to two fog-blended overlapping silhouettes (closer dark misty foothills + farther hazy alpine peaks).
  7. **Dark near-black underside bands on spruce trees (`0:01`, `0:12`)** — `src/world/firs.js`: tightened whorl vertical spacing, added lower skirt boughs, softened inner vertex AO, and blended foliage normals outward/upward.
  8. **Darker wet slate boulders (`src/world/slice-art.js`)** & updated hardcoded HUD label in `index.html` (`VELMORA · BUILD 057`).
- **Verified locally**: `compile_applet` PASS, `lint_applet` PASS, `node --check` on all 4 modified JS modules OK, `node tests/run.mjs` (**242 PASS / 0 FAIL**).
- **Still honestly open from video**: `crouch_walk` slides legs while playing `crouch_idle` (`0:25–0:27`, missing native clip), low-poly procedural silhouette of camp props/rocks can still be elevated further with real authored GLBs, and camera brushed inside `ford_support` cube side (`0:28–0:29`, now visually boulder-covered; full swept camera collision still pending). Re-record after Build 057 to verify visually on device.

## QA infrastructure checkpoint — 2026-12-28
- Workflow instructions streamlined in 24e32fb; existing chapter and station browser suites wired into CI in f3c5489; pinned Playwright container in d1a65c7.
- Run 52274825301 failed with zero jobs returned by jobs endpoint; root cause not established. Pages run 52274823747 succeeded. No new browser gameplay pass or visual acceptance claimed.
- Next: inspect workflow validation annotations or run the existing suites in a separate available browser environment. Do not repeat speculative runner configuration changes. Gate 0 remains open. Build 057 gameplay unchanged.


## 2026-12-28 — Chapter 1 industrial and forest asset integration
- Imported five 1K CC0 PBR sets (20 JPEG maps) and three glTF kits: modular industrial pipes, wooden crate, tree stump. Import jobs 52276366637, 52276752236 and 52277010639 succeeded.
- Shared palette loads industrial materials and models on non-low tiers; procedural fallbacks retained. Station platform and sawmill paths use tiled UVs. Station has three decorative pipe joints; camp supply crate has a model fallback; forest has two stump props.
- Source commits: 418f3165, 21d2024f, d6e91f88, 075aecb4, a793732d, 75c69e1f, 4cc96951, 0321fc23. Fir branch variation: f78880aa.
- No gameplay or collision changes intended. Browser rendering, placement, GPU memory and device FPS remain unverified. Regression workflow remains failing; no release gate passed by this block.

## 2026-12-28 • Build 058 • Brána zatmenia

- Základ f87516b a oprava CI e6ecacf. [Audit, architektúra, dôkazy a ďalší krok](design/TEMPLE-AUDIT.md). Zmena zadania na štyri kapitoly je zaznamenaná v GDD. Staré uložené pozície ostávajú oddelené. Menu spúšťa samostatnú scénu temple.html bez postavy a bez zápisu postupu.
- V pôvodnej hre je zapojený rozpracovaný krok v podrepe s IK a zvislá kontrola kamery cez Jolt. Lokálne prešli chapter aj station v Chromiu. Na každom z dvoch rigov bolo v kontrolnej trase 305 vzoriek podrepu, kosti špičiek približne 1 až 8,5 cm nad základňou. Prešli skúšky prekážky mimo osi a nízkeho trámu. Kontrola syntaxe a 242 kontrol Node prešli.
- Náhľad prešiel lokálnym testom temple v oboch profiloch. CI pridáva beh temple na High a snímky do artefaktu. Fáza 1 uzavretá, prvá scéna fázy 2 zverejniteľná. Pokračovať kontrolou vegetácie, vodných okrajov, svetla a ďalších prostredí vo fáze 2. Bez merania na POCO a bez prijatia celej fázy 2 nevyhlasovať cieľ 60 FPS ani pripravenosť na fázu 3.

## 2026-12-28 • Build 059 • Rieka pod klenbou

- Základ 6a560b6. Vstup z hlavného menu otvára temple.html. Jedna scéna má štyri dotykové pohľady od pralesa cez vodopád a skalnú klenbu k Bráne zatmenia. Nový profil dna, klenba, brehy, stromy a korene používajú Jolt. Pôvodná expedícia, ovládanie a uložené pozície ostávajú oddelené.
- Lokálne prešli build, 242 kontrol Node, obe pôvodné sady v Chromiu a temple-browser na High aj Low. Kamera prešla skúškou 120 úsekov cez Jolt. Zaznamenané maximum v snímkach boli 158 228 trojuholníkov a 66 volaní pre High, 95 052 a 65 pre Low. Po návrate k bráne obidva profily opakovane hlásili 32 geometrií a 18 textúr. Krátka skúška nie je dlhodobý pamäťový ani FPS test. CI teraz vykonáva aj Low.
- [Kontrola fázy 2](design/TEMPLE-AUDIT.md) ostáva otvorená. Ďalej plynulé prechody vzdialenej vegetácie, aktualizácia odrazu pri pohybe prostredia, tiene a merania na zariadení. Prechod je kamerový, zatiaľ bez hrateľnej postavy. Neoznačovať za dokončenú kapitolu.

## 2026-12-28 • Build 060 • Zatopené katakomby

- Základ 103bb2a. Nové pohľady v temple.html sú crypt a owl. Vstup cez view=gate umožní sledovať fyzické otvorenie brány po výbere Katakomby. Stále ide o vizuálny režim. Uložené pozície expedície sa nemenia.
- Prešli lokálny build, 242 kontrol Node, chapter aj station v Chromiu, obe kvality temple-browser a samostatný priechod pri bežiacom časovaní na dotykovom rozložení 844 × 390. Bez fyzického merania FPS na POCO. [Kontrolný bod a nedostatky](design/TEMPLE-AUDIT.md). Testy a parameter perf opisuje TESTING.md.
- [Blender generátor](tools/owl.py) vytvoril originálny reliéf so 6 634 trojuholníkmi. Veľkosť a SHA-256 oboch GLB skontrolované oproti lokálnemu manifestu. Nasleduje dokončenie vizuálnej fázy, predovšetkým dynamických tieňov a prechodov detailov. Ďalšie mechaniky a kampaň nie sú uzavreté.

## 2026-12-28 · Build 061 · Výprava za Okom sovy

Základ main 6a7e843. Vstup z hlavného menu cez Hrať · Brána zatmenia spúšťa samostatnú hrateľnú skúšku s Joltom, kamerou a dvoma kontextovými tlačidlami. Pôvodný príbeh a uložené expedície ostávajú dostupné. Vlastný kľúč velmora.eclipse.1 pre každú postavu obnoví otvorenú bránu po prechode do katakomb. Parametrom view=forest sa spúšťa kontrolný režim.

1. V Blenderi 4.3.2 vznikla výstroj, úprava oboch postáv a 30 pohybových vrstiev pre každú. Zostávajú licencované tváre, kostry, textúry a základné klipy Rocketbox. Popisuje ich CHARACTERS.md. Do samostatných súborov Blenderu sa prenieslo 949 vzoriek pre Maru a 936 pre Adama. Pri opätovnom otvorení oboch súborov sa skontrolovali tri polohy každej akcie, rozmery a vložené textúry.
2. Skúška vedie z výstupku cez vodu a schody k dvom prepojeným kotúčom. Za bránou sa striedajú dve výšky vĺn. Cieľom je získať Oko sovy. Zlyhanie umožní opakovanie. Zmenené stupne používajú rovnaké povrchy pre Jolt aj vykreslenie. Vodorovné plochy majú vlastné súradnice textúry.
3. Vzorky z animovanej kostry ukázali maximálnu absolútnu výchylku tvaru bundy pri chôdzi 2,21 mm, kluse 4,23 mm a šprinte 6,43 mm. Pri samostatnom dotykovom skoku a dopade dosiahla 12,39 mm. Tieto hodnoty opisujú iba simuláciu v hre.
4. Celá fáza animácií ostáva otvorená. Treba skontrolovať chodidlá pri prudkom otočení a schodoch, dopracovať kontakty rúk, smerové pohyby a prepojiť zostávajúce pohyby s mechanikami. Hrateľná skúška ešte netvorí celú kapitolu. Výkon na fyzickom POCO X7 Pro a plynulosť dlhého hrania zostávajú neoverené.

Lokálne overenie prešlo v Chromiu cez Playwright vrátane chapter, station, temple v nízkom aj vysokom detaile a temple-play. Pri oboch postavách test vykonal dotykový skok, drep, joystick, vyriešenie pečate, prehru, návrat, tri úspešné vyhnutia a zisk relikvie so 100 bodmi zdravia. Samostatne prešlo 242 kontrol Node a npm run build. Po bočnej kontrole pohybu sa opravilo znamienko rotácie kolien a lakťov a zopakovali sa testy oboch postáv. Ďalší krok je prepojiť prechod s príbehom po uzavretí vizuálnej a pohybovej kontroly.

## Gate 0 continuation · CI baseline verified (2026-12-28)

- Reviewed current `main` at `6f26f0a9f23130fe64549d0c5530596263d5e863`. GitHub Actions run [52355798124](https://github.com/nosayy/Velmorav2/actions/runs/52355798124) completed successfully on that exact commit.
- All five jobs passed: regression, browser chapter, browser station, browser temple (visual route), and browser temple-play (both protagonists).
- Regression job: `npm run build` passed; `tests/run.mjs` emitted 242 PASS assertions and 0 FAIL assertions (including 42/42 core self-tests).
- Temple-play browser suite exercised Mara and Adam: touch movement, jump, crouch, seal interaction, gate opening, failure, checkpoint recovery, tide dodges, relic collection and replay. No browser console/page errors were captured.
- This is automated CI evidence, not a physical Android run. The deterministic browser suite does not establish sustained 60 FPS, thermal stability, natural first-time play duration, or real two-device co-op.
- Static review of the current temple implementation confirms that the crypt is one generated chamber; the playable trial still uses the existing seal and wave sequence. There is no integrated swim/dive system. The reflection water shader and its render-target pass are existing costs to account for when adding geometry.
- Gate 0 remains OPEN: complete source/asset provenance review, first-chapter runtime acceptance, physical Android profiling and real co-op acceptance are not evidenced by this CI run. No gameplay changes are authorized by this checkpoint.

## Gate 0 continuation · zero-transform save regression (2026-12-28)

- Current HEAD before this note: `db5901f3ea3eafaa39fcf64f6c2bb57a2fc79780`.
- Added save/load assertions for both all-zero and non-zero player transforms in `tests/run.mjs`. This protects valid zero coordinates and yaw from being replaced by fallback values.
- GitHub Actions run [52397055163](https://github.com/nosayy/Velmorav2/actions/runs/52397055163): regression job completed successfully; `npm run build` passed and `tests/run.mjs` reported 246 PASS / 0 FAIL, including the new zero-transform round-trip assertion. Chapter browser job passed; station, temple and temple-play jobs were still running when this note was written.
- Owner reports the current Android build is smooth with occasional minor stutters. Treat this as qualitative device feedback, not a measured FPS/frame-time benchmark.
- Asset reconciliation remains open: the checked-in manifest and runtime source identify Poly Haven texture/prop sources and Microsoft Rocketbox-derived avatar/animation files. The owner's statement that generated work is theirs is recorded in `ASSET-AUDIT.md`; it does not erase the manifest's third-party source records. Preserve those records unless the shipped files are replaced and independently verified.
- Gate 0 remains OPEN. Chapter 01 natural-play/runtime acceptance, real two-client co-op, and measured Android frame-time/thermal profiling remain outstanding. No catacomb gameplay expansion has been made.

## Gate 0 follow-up · Jolt-only character guard · 2026-12-28

- Commit: `f0c45f0a216764dd117c9061488197eef445be45`.
- Removed the last silent plain-object character fallback from `PhysicsWorld.createCharacter()`. Character creation now fails explicitly unless Jolt has initialized. Bootstrap already awaits `physics.init()` before world/player construction.
- Added a regression assertion that uninitialized physics cannot create a character.
- GitHub Actions [run 52397392916](https://github.com/nosayy/Velmorav2/actions/runs/52397392916): build PASS; regression 247 PASS / 0 FAIL; browser chapter PASS for Mara and Adam; browser station PASS for Mara and Adam; browser temple-play PASS for both heroes (touch movement, jumps, seal, checkpoint, failure, recovery, tide and relic). The temple visual High/Low route job was still running when this note was written.
- This closes the stale silent-character-fallback and zero-transform-save findings. Gate 0 remains open for asset-source reconciliation, strict co-op/network validation, natural Chapter 01 runtime acceptance and measured Android performance/thermal evidence.

## Gate 0 regression baseline · full run complete · 2026-12-28

- Commit tested: `f0c45f0a216764dd117c9061488197eef445be45`.
- GitHub Actions [52397392916](https://github.com/nosayy/Velmorav2/actions/runs/52397392916) completed successfully; all five jobs passed.
- Regression: `npm run build` PASS; `tests/run.mjs` 247 PASS / 0 FAIL.
- Browser chapter and station passed for Mara and Adam; temple-play passed for both protagonists; temple visual route passed High and Low.
- Temple browser-only observed maxima: High 72 draw calls / 164,656 triangles; Low 70 draw calls / 99,024 triangles. Renderer stabilized at 46 geometries / 18 textures on the High route and 46 / 18 on the Low route. These are deterministic Chromium/SwiftShader scene-budget checks, not Android FPS measurements.
- Jolt-only character creation guard and zero-transform save round trips are covered by regression tests.
- Gate 0 remains OPEN for real Android frame-time/thermal capture, natural Chapter 01 playtime, actual two-device co-op/reconnect, and final asset-source reconciliation. Owner's smooth-with-occasional-stutters report remains qualitative.

## Owner direction clarification · 2026-12-28

The owner confirms that VELMORA is still in active development and that its current direction began with build 058. Earlier concepts and game elements were deliberately removed; they must not be restored or used as assumptions for new work. The current repository runtime and the owner's latest explicit decisions take precedence over historical audits and plans. Older records are reference-only until checked against the post-058 code. ChatGPT usage limits frequently interrupt work, so each coherent change must leave a concise, accurate handoff: commit, changed files, verified evidence, open issue and next action. This clarification does not claim the game is release-ready and does not authorize inventing unspecified design details.


## Mara · runtime contour refinement · 2026-12-28
- Source change: commit `92a85d6857678fcaacc3fa1afb55a5ef25a428b1` in `src/player/expedition.js` adds a 10 mm bind-space outward fit to Mara's upper expedition jacket after skinning. The adjustment reuses the current rig and does not add bones or alter collision, capsule dimensions, locomotion or Adam.
- Existing secondary motion was confirmed in the current runtime: `SupportUp` / `SupportDown` morph targets driven by a damped spring from Spine2 vertical acceleration, integrated in substeps up to 1/180 s and bounded to 16 mm. This pass preserves that system rather than replacing it.
- Documentation: commit `24ee8fb344a59355d983bab6f79c6bb91f1b6253` updates `CHARACTERS.md` to distinguish the runtime contour from the Blender export.
- Verification at handoff: source inspected; automated build/browser CI for the new commit has not yet been observed. No Blender re-export was performed. No physical Android visual or motion test is claimed.
- Next: verify the new shader on the current character in browser CI, then inspect Mara in idle, walk, jog, sprint, jump and landing on the Android device. Tune only if the visible contour or secondary motion shows clipping, excessive bounce or clothing intersection.


## Main menu focus · build 062 · 2026-12-28
- Owner requested that the active main campaign and Eclipse Gate remain the only visible game destinations; old test/slice and co-op entry points were confusing the live menu.
- Commits: `60ebf8c2e7b2cb500824c35650d179f8d43409dd` updates `index.html`; `347e19aee33342abaec297f412bdac9d3f24af4f` adds Slovak/English main-campaign label in `src/game/story.js`; `2befed3df107228585403f0d9ff3cd1bf9cc8817` removes legacy menu wiring from `src/core/bootstrap.js`; `1769c46c5e3852ccf758a4d6b05b1bfb89a82f3f` hides the QA DEBUG toggle in normal play (still available with `?debug=1`); `5f4cc516b416dc527182316290cc21a3ba05c8e6` updates `tests/station-browser.cjs` to enter its dev-only station route directly rather than through a player-facing menu button.
- Visible menu now keeps protagonist selection, Continue when a save exists, Main Campaign, Eclipse Gate and Settings. Removed visible test/slice selector, co-op host/join controls and P2P/NAT note. Co-op implementation and test route code are not deleted from the repository; they are simply no longer exposed as active menu choices. The Gate link still opens `temple.html` without `?view`, which selects the playable game path (`play = !params.has('view')`).
- Verification at handoff: source edits committed; automated CI for build 062 not yet observed; no Android device retest claimed. Next: verify campaign Continue/New flow, direct Eclipse Gate entry, settings, and station browser test in CI.


## Mara sleeveless field-top redesign · build 062 · 2026-12-28
- Owner confirmed Mara needs a complete visual refresh: sleeveless field top rather than a shirt/jacket silhouette, fuller adult chest proportions, and clearly visible natural secondary motion. Adam remains unchanged.
- Runtime changes: `src/player/expedition.js` now applies a stronger 24 mm chest contour, recolors Mara's upper garment to a jade sleeveless field-top treatment with exposed shoulder/upper-arm area, and drives the existing SupportUp/SupportDown morphs with a gait-synchronous damped spring plus airborne/landing input. Spring bound is 32 mm; substep integration is capped at 1/180 s. No extra bones, physics bodies, collider changes or movement-speed changes.
- Blender source: `tools/expedition.py` now expands the base contour from 42 mm to 60 mm and support morphs from 16 mm to 32 mm for the next export regeneration. The repository does not contain editable .blend source files; this environment has no Blender executable, so the exported Mara GLB was not regenerated. Runtime shader and morph-influence changes are committed, but final visual verification of the tank-top cut and silhouette remains open.
- Cache versions bumped in `src/player/animation.js` and `src/core/bootstrap.js`. `CHARACTERS.md` records the redesign.
- Commits: `63c73d3763abd0f613622ef9a81b6b7ba09189e4`, `48a15daba61e6750febcf957a40485c95df115d8`, `106474c87758e95ceac26ec63ada029013c88623`, `aac5f3bf5757a32d5e476c09acd1b5218dfa5534`, `14e451a2af6cf235b0277b5aa57e71965f81652e`, `1058580e1d6d61dfb2215c4735ee551c7434b37f`.
- Verification: GitHub Actions regression job for `106474c87758e95ceac26ec63ada029013c88623` passed `npm run build` and `tests/run.mjs`; browser gameplay jobs were still running at time of this note. Android device verification and Blender export regeneration remain open.
- Next: complete browser CI; regenerate `mara-expedition.glb` using Blender 4.3.2 and the documented pipeline, then visually inspect Mara from front/side and test walk, jog, sprint, jump and landing on Android.


## Mara breathing and proportion pass · build 062 · 2026-12-28
- Continued the Mara-only visual pass. The intended body silhouette is a fuller, adult, athletic D-cup-inspired proportion, not a literal cup-size measurement; no explicit nudity or exposed chest. The Blender contour displacement is now 70 mm in the source generator (previously 60 mm), preserving the existing skeleton and body topology.
- Added continuous breathing in `src/player/expedition.js`: approximately 3.35-second inhale/exhale, layered across Spine1 and Spine2 while idle, walking, running or aiming. When the regenerated GLB provides the targets, BreathIn/BreathOut morphs animate the whole rib cage; current runtime uses bone motion immediately and checks morph target availability before driving indices 2/3.
- `tools/expedition.py` now authors BreathIn/BreathOut whole-rib-cage shape keys and increases the chest contour. No extra physics bodies or bones are added. Android performance and final deformation still need device review.
- Future menu concept recorded only: Mara holding a bow at an off-screen threat while breathing. Not implemented because enemies and their visual presentation are not ready.
- Commits for this continuation: `bb7f949adcffd3780bd4ef85a457ea7379dd1c11`, `48306a0c6d6f34eb34bab0e77a44ff181604d277`, `b94184f7218c58ff7e41fcf600a36365cfb4d9ee` plus cache/documentation commits.
- Next: run regression/browser CI, regenerate and inspect the Blender GLB, then review Mara's breathing and gait on Android.


## Mara + campaign menu refinement · 2026-12-28
- Commit `1c3c041c62a6d495be5bd11212ff3e4c03c0a414`: removed the duplicate legacy “Hlavná kampaň” button and made **Brána zatmenia** the single new-campaign entry in the player-facing menu.
- Commits `83380966a8c60f1c005ffb8e2ccaa3cb3dcc8811` and `08fa13e739016933e26f6eadfc800a993c18713e`: lowered/widened Mara's shader-based V neckline, increased runtime chest contour to 34 mm, and applied a restrained warm tint to Mara's existing head material while preserving its face texture. Adam is not changed.
- Cache refresh commits: `439815b82f7f96af1b9d19b5eab2ec5e6ffd1072` and `9d4e4210100c3fecfda91926b12b71824fd774f4`. Character documentation: `de015bdd5af7688dc04cf337593fb369ebfed591`.
- Important limitation: the current GLB was not regenerated; the editable Blender source still needs a Blender 4.3.2 export. The sleeveless/tank-top appearance is still shader-based rather than a separately modelled garment. Face warmth, neckline and silhouette need browser/Android visual inspection before acceptance. No claim of visual completion or device performance is made.
- Verification: GitHub Actions regression workflow and browser jobs for these commits are pending at handoff. Next: check the latest workflow, then arrange the Blender export and inspect Mara from front/side in idle, walk, jog, sprint, jump and landing.


## Mara Blender export automation · 2026-12-28
- Added `.github/workflows/regenerate-mara.yml` (commits `f192d0938a70f40877c1c324153cb2a35eb5909a`, `e95752cc6a4eb0ffcd907679dc06dfa69ed35660`). It provisions Blender 4.3.2, unpacks the licensed avatar source, runs the existing expedition generator, validates the Mara GLB header/rig/morph-target count, uploads the GLB for review, and commits only `mara-expedition.glb`; Adam's exported asset is not staged.
- The export workflow run `52402157906` is queued at handoff. No regenerated GLB or morph validation is claimed yet.
- Regression workflow for source/docs commit `522c12645bb49a0f48a2a0a4089bbaaa3d95db13`: regression job passed; browser jobs were still running. Regression for workflow commit `e95752cc6a4eb0ffcd907679dc06dfa69ed35660` is queued.
- Next: inspect export workflow output and artifact, confirm four Mara morph targets and rig integrity, then review the actual model visually before treating the clothing/shape pass as complete.


## Mara body and live Eclipse Gate menu pass · 2026-12-28
- Runtime breathing fix `4b8507b3fc458aa6dc8ac287e643382c1669f181`: resolves morph indices by exported target names (SupportUp/Down, BreathIn/Out) instead of assuming numeric indices; increases the bone-based inhale/exhale layer and exposes breathing phase in animation QA. This addresses the previous fragile hard-coded [2]/[3] mapping.
- Blender source `9cc01b79afe89d68feb868304640ff76101f3403`: adds a restrained posterior glute/hip contour to Mara's base body and makes BreathIn/BreathOut lateral expansion opposite-phase instead of accidentally identical. The shape change is source-side until a new GLB is committed.
- Live menu scene: `7960bd7743ac4a5685ed61e1e320625440c1a50e`, `d587f590f615fcca23b87f393201a27e502ccd70`, `92e9c08a13f836f8592a30565eff4b5103dcb912`, `a7e507a17daf6f98b142c9c2f86e307cd7218dee`, `d4bfe6f5fe16ad208d49ee7c75cc7a570d4489f8`, `a6b0f08dfc65d58e9330f6ee8f366322090f9fa2`, `819cc872882ce48ece98947378d6776ef3ca412a`, `7dba0e99c08831b44b2b8963fcd3f347d7366039`, `5b2888d32ff7543c1db473d923027e4247cd9045`, `a9539bdb3dc36034389d7a69262e4d39671b02e9`, `1aebcab2aab3a26b4be1da96a18bdd7d9c3fd16e`, `b3658b66ff79147cca2d1739a041c3ae8e0a1303`, `0779add817616f734e97eb5c1c080344af01249b`, `9f88dbe44b03c6c965ecabd2eaf3e7c61b4f5390`, `0c039b18b5602f99f299ec5b33a3dc726e4a4f1c`, `f9145ac406356486fa57cd0c8e274fcdd04e7479`, `5d93d18921dca89b87dfc7af02cb16fd83be144b`, `955f33d6d6d67efdc6f26361c65c3173c21bbf82`. Index menu now layers a live temple scene behind the existing panel; the temple scene holds Mara in a draw pose with a bow/arrow aimed toward the camera and continues the breathing update. Mobile portrait/landscape menu layout was adjusted to keep the character visible. This is a new presentation path and still needs browser screenshot review and Android visual/performance verification.
- Added `tests/menu-browser.cjs` and included it in the regression matrix; chapter/station tests now enter through deterministic QA routes rather than the removed menu button. The first export attempt generated a 535,500-byte Mara GLB with one skin and four morph targets, but failed to commit because the runner's Blender download endpoint returned HTTP 403. The subsequent attempt using the resilient pinned Blender installer is queued under run `52404129475`.
- Latest regression and Pages runs for commit `70f143b3642816ff8a4dcf4aabf96a724fa9151d` are queued. No browser/Android visual acceptance is claimed yet. Next: review the export job, confirm exact morph target names, verify menu browser screenshot and regression jobs, then check Pages deployment.
- Remaining art gap: the jade tank-top is still currently rendered by the tailoring shader, not a separately modelled garment mesh. Do not mark the outfit complete until a true garment surface and its neckline/armholes are implemented and inspected.


### Follow-up corrections · live menu and export pipeline
- The first attempt using `bradyajohnston/setup-blender@v5` installed Blender successfully but the workflow still invoked the old hard-coded `/tmp/blender-4.3.2-linux-x64/blender` path. Commit `721c6c16180924cb547b9319aea866f16e7e87c7` corrects this to the action-provided `blender` executable. Export run `52404286783` is queued for this corrected path.
- The current export source includes Mara's hip/glute base contour and opposite-phase rib-cage morphs. The runtime now resolves morph targets by exported names and exposes a live inhale phase diagnostic.
- The live gate menu uses a dedicated `temple.html?menu=1` scene in an iframe behind the index menu. It fixes Mara as the menu archer, attaches a drawn bow/arrow to her hand, drives the draw pose plus breathing, and keeps the existing campaign selection/menu controls. Main viewport rendering is skipped while the menu is visible. Menu browser coverage is in `tests/menu-browser.cjs` and the CI matrix.
- Browser/Android screenshot review remains outstanding. The separate 3D tank-top garment mesh has not yet been authored; current jade top is still shader-based. Do not call the outfit complete.


### Mara garment geometry and menu test follow-up · 2026-12-29
- Blender source commit `9cc7643bfb8518f383810db52d6f041c2a15985e` adds a separate fitted jade tank-top shell to the skinned Equipment mesh, with a hem edge and two shoulder straps. This is intended to move the outfit beyond the previous shader-only colour treatment. It follows the existing Spine2 rig and adds no bones or physics bodies. The hip/glute contour was also increased from 38 mm to 58 mm posterior displacement with a modest 16 mm lateral contribution.
- The exported Mara GLB from run `52404288875` was downloaded and inspected: one skin, 84 nodes, four named body morph targets. Sparse morph data confirms non-zero deltas: SupportUp/Down max about 31.8 mm; BreathIn/Out max about 16.1 mm. That export was unchanged relative to the already tracked GLB because the previous source changes had already been exported. It does not contain the new separate tank-top shell yet.
- The new tank-top source object is named `Wayfinder • Jade Tank Top`. Workflow commit `84b40dba5d83de4ff6c087e0518fb64e3401b2e9` now triggers model regeneration when `tools/expedition.py`, `tools/motion.py`, or `tools/unpack-heroes.mjs` changes, and validation requires a named Jade Tank Top node plus the four morph targets. Export run `52405126432` is queued; do not claim the new garment is in the live GLB until this run succeeds and the resulting GLB hash changes.
- Runtime cache-bust commit `618b7577f952190cdd12c9b21d16dc5a389e77d7` requests the next Mara expedition GLB with `?v=062mara4`; animation module import updated in `6b1bc2261fc8fe6b36bfb125c6f228df8759a2d2`.
- Browser menu test commit `e921eb2cf08d46b4eb34c6304a6eb8c10b891188` now checks both the dedicated gate/archer scene's breathing phase and the complete index menu with its live iframe backdrop, then captures both screenshots. Regression run `52405126431` is queued; previous Pages build `52404331564` succeeded for the earlier live-menu commit.
- Next: verify the export job produces the new garment node, inspect the browser screenshot for mesh fit/clipping, run Android portrait/landscape check, then tune the top's neckline/armholes and glute silhouette based on actual rendered output. The top is not yet visually accepted.


### Tank-top export completed · 2026-12-29
- Blender export run `52405126432` completed successfully and committed the regenerated Mara model as `c0ebc26a0d95220c8fb1f6b0d8a3bab19ae6b351`. The GLB is now 557,160 bytes (previously 538,912 bytes), contains one 84-joint skin, the four named morph targets, and a distinct node `Wayfinder • Jade Tank Top` with its own skinned equipment mesh (3,724 vertices). The model export validation passed.
- The new 3D tank-top shell, hem edge and shoulder straps are now present in the repository GLB; the previous shader tailoring remains as an underlayer. This is a real additional mesh, not merely a shader colour change. Visual fit, clipping, neckline and armhole quality still require browser screenshot and Android inspection.
- Runtime requests the new GLB with `?v=062mara4`. The main Pages build for the generated GLB is in progress (build stage passed); deploy stage has not yet been confirmed. Regression run `52405220515` remains queued, including the expanded full-menu browser test.
- Do not claim final visual acceptance or Android performance acceptance until screenshots and device testing are complete.


## BUILD 063 · Mara-first main menu and idle presentation
- Removed the Adam protagonist selector from the landing menu. Mara Voss is the only featured protagonist; Adam remains the intended co-op partner, not a solo menu choice.
- Main campaign entry now explicitly requests `hero=mara`.
- Replaced the forced bow-draw animation in the menu backdrop with a standing rest/idle action. The decorative bow remains attached, but the menu no longer forces the awkward drawn pose; a deliberate aiming pose can return when its presentation is ready.
- Kept the continuous breathing update active during idle. Browser QA now checks the idle menu pose and breathing phase progression, in addition to the tank-top mesh and morph target connection.
- Screenshot review from Android (user-provided, portrait): previous menu showed Mara in a low/awkward silhouette and occupied too much vertical space with the two-character selector. This patch addresses the selector and forced draw pose; visual confirmation and breathing visibility still require a fresh mobile reload.
- Tests: source-level changes only at commit time; browser QA and Android visual acceptance pending.


## BUILD 063 · Mara outfit visibility and menu lighting correction
- Android screenshot review showed the exported tank-top was not visually reading as a fitted garment and Mara's menu presentation was too dark/unclear.
- Blender source: widened and deepened the separate Jade Tank Top shell, shifted it slightly forward from the torso to reduce body clipping, increased strap width, and raised the jade material brightness. Kept the same Spine2 skinning and existing rig.
- Runtime: tank-top/equipment material is double-sided to avoid disappearing faces from exporter winding differences; cache key advanced to `063tankfit1`. Diagnostics expose gear visibility and vertex count.
- Menu: added a soft hemisphere fill and warm directional key light, and reframed the camera slightly closer with a lower look target so Mara reads more clearly above the mobile menu panel. No change to Adam or gameplay lighting.
- QA now asserts that the distinct clothing mesh is visible and has geometry, in addition to the idle pose and breathing checks.
- Required next validation: regenerate Mara GLB with Blender 4.3.2, wait for Pages and regression workflows, inspect fresh browser screenshots and Android. This source edit alone does not prove the garment is visually accepted.


## NEXT CHARACTER ART MILESTONE · Mara bow and archery animation (planned)
- After the current Mara outfit/export and visual QA pass, create her original 3D bow in Blender.
- Animate the full readable sequence: reach for bow, raise, nock arrow, draw string, aim/hold, release, follow-through and lower back to idle. Add natural breathing during the aim hold and smooth transitions from/to locomotion.
- Fit grip and string mechanics to Mara's current rig; check arrow alignment and hand contacts. Keep the asset lightweight for Android and do not modify Adam.
- Use the finished pose in the main menu only when the archery animation and enemy/combat presentation are ready. Until then keep Mara in a natural idle pose.
- Status: planned only; no bow mesh or archery animation is claimed as implemented yet.


## BUILD 064 · Exploration discovery and field journal
- Added first-visit discovery for the eight authored Chapter 01 sectors. Entering a sector records it once, persists it in the first-slice save, and shows a short localized discovery toast. Failed saves roll the discovery back rather than claiming persistence.
- The field journal now lists the regions the player has actually explored in Slovak or English. This is a lightweight first step toward the in-game map; it does not pretend the proposed 320x480m layout is fully traversable or render undiscovered geography.
- Save restore validates discovered sector IDs against the authored chapter layout, rejects duplicates/unknown IDs, and remains backward-compatible with older saves that have no discovery field.
- Tests added for first-visit behavior, unknown IDs, save/restore and invalid discovery data. Test execution and Pages deployment pending.
- Changed files: `src/game/first-slice-progress.js`, `src/game/slice-session.js`, `src/ui/field-kit.js`, `tests/run.mjs`, `DEVELOPMENT-STATUS.md`.
- Next: run regression, then implement the first true new traversal mechanic (dynamic rope swing) as a separate tested step; do not modify Mara's rig until a new mechanic needs its animation.

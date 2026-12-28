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

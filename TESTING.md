# Acceptance gates — no false completion

**058 • temple**. With the browser workflow dependencies installed and server.js on port 8113, run `VELMORA_TEST_DEPS="$PWD/node_modules" node tests/temple-browser.cjs`. Set LOW=1 for the reduced profile and CAPTURE_DIR for the three PNG captures. The suite manually advances the real render function with fixed timestamps. It checks shader errors, Jolt hits, pointer rotation, touch zoom, budgets, GPU object counts and portrait resize. The suite does not measure phone FPS. See [measurements](design/TEMPLE-AUDIT.md).

All tests initially NOT RUN. Record date, commit, environment, steps, actual result and evidence. Static review is not runtime verification. Proposed numerical thresholds are engineering targets, adjust only with documented evidence.
| Area | Required acceptance |
|---|---|
| Boot | Clean load on GitHub Pages subpath; no uncaught errors; missing assets show recoverable error |
| Character | Real rigged GLB, valid animation clips; walk/run/idle transitions without visible snapping, sliding or broken limbs; no primitive final avatar |
| Physics | Stable capsule, no tunneling through walls in repeated runs, correct slopes and steps, stable behavior at 30/60/120 render FPS |
| Jump | Manual jump, grounded checks, believable landing; no infinite jump |
| Traversal | Ledge/mantle only when reachable and landing clear; blocked headroom prevents standing; cancel/fall safely; repeat each case 10 times |
| Camera | No wall penetration, stable shoulder framing, smooth recovery, sensitivity settings |
| Mobile | One joystick + drag + at most two contextual actions; simultaneous touches, cancel, rotation and resume tested |
| World | Natural connected routes, no floating obstacle course; inspect actual gameplay screenshots from multiple angles |
| Story | First-time playtest with meaningful objective, clues, puzzle, danger, checkpoint and chapter continuation; record actual duration |
| Save | Reload after checkpoint; restore quest/inventory/world state; corrupted data handled safely |
| Co-op | Two independent clients, host/join, shared puzzle, revive, disconnect/reconnect, duplicate event rejection; report network conditions |
| Performance | Measure frame times and memory on POCO X7 Pro where available; target stable 60 FPS at suitable profile; no invented device results |
## Evidence
Run syntax/import checks and automated tests where available; use browser runtime and real devices when accessible. Record screenshots/video and console output where possible. If a test cannot run, mark NOT RUN and explain. A stage is not accepted while critical tests fail or remain unverified. Do not label placeholders as production assets.
## Reproducible chapter route · BUILD 042
Run the existing syntax and regression workflow. For additional local QA use a developer environment with Playwright and Chromium, serve the repository at http://127.0.0.1:8113/ and run `node tests/chapter-browser.cjs`. Options are VELMORA_TEST_URL for a different local origin, CHROMIUM_PATH for a browser executable and VELMORA_TEST_DEPS for an external node_modules directory containing the pinned three, peerjs and jolt-physics packages. No test dependency ships in the game.

The test intercepts the bootstrap response to drive fixed steps in an isolated browser context. It walks via synthetic input vectors using real Jolt terrain and boxes, checks distinct IDs, taps the radio and journal, saves midway through the pump, returns through Continue, takes both forest routes in separate runs, checks an optional discovery, crosses the lowering bridge after it lands, enters the opened corridor, verifies completion, resumes and resets. It bypasses normal frame pacing and uses known solutions. It cannot measure first-player time, full touch usability or FPS. On a device test the false anchor, journal while paused, flooding and ridge, background/resume inside a puzzle, reopen with the other language and check for stalled objectives. QA separates simulation seconds from visible instrument time.

## Build 043 · 2026-12-27
Local Node 24 npm run build and node tests/run.mjs passed, 97 checks in total. Headless Chromium 131, SwiftShader, 600 × 320 touch context, pinned three 0.170.0, Jolt 0.29.0 and PeerJS 1.5.4 served from local package mirrors. Run node server.js, set VELMORA_TEST_URL=http://127.0.0.1:3000/ and optionally CHROMIUM_PATH and VELMORA_TEST_DEPS, then:
- node tests/chapter-browser.cjs passed both original routes, 68/100 HP respectively, chapter_done and no captured errors.
- node tests/station-browser.cjs passed both preview routes, Mara high trail/ladder and Adam ford/latch. Reload after assist resumed on the platform and reload after escort retained safe_bank. Original save sentinel unchanged. Tests inject fixed-step movement and slot commands, no player position overrides.
- Separate real-time touch emulation smoke check reached camp with Mara. No real phone or full real-time playthrough tested.

## Build 044 · 2026-12-27
Same local runtime and mirrors as 043. Build and 100 checks passed. Both chapter-browser.cjs routes reached chapter_done. station-browser.cjs passed both new route pairs with slot inputs, including the actual ascent for Mara, automatic windfall crouch/stand for Adam, distinct gate states, rescue checkpoint reloads and unchanged legacy sentinel. A separate real-time Chromium touch start reached camp.
After the route tests, traversal-checks.cjs intentionally resets to each approach. 120 successful ascents (2 avatars × 2 obstacles × 3 simulated camera cadences × 10), Jolt position checked at fixed 60 Hz. Camera updates at 30/60/120 Hz with interpolated positions, no GPU performance claim. Both avatars passed manual release, obstructed grip, blocked retry, obstruction after starting, removed support, retained manual stealth and an off-axis camera obstacle missed by the centre ray. Local automated checks only. Physical phones, dynamic bodies, animation contact and full-duration tests remain open.

## Build 045 · 2026-12-27
Base 1ee33fa, same local Node/Chromium/Jolt package setup as 044. Syntax build and 107 checks passed. Both original chapter-browser routes reached chapter_done (Mara 68 HP; Adam 100 HP), no captured runtime/asset/listener errors.
station-browser.cjs now walks both entire A–D routes using fixed-step input (no teleport shortcuts in the route itself). Mara: high trail, ladder, rescue, generator noise, exterior cache. Adam: ford, latch, rescue, crouched office route. Both rescued grounded technician, six saved missions, save/reload of station and evidence, original save sentinel retained. 120 ascent repetitions still passed.
After route acceptance, npc-checks.cjs intentionally sets fixture start points: NPC blocks at wall, resumes after removal, stepping NPC does not reposition player, player slides around inner capsule without passing through it (minimum horizontal separation >0.64 m), separate NPC body IDs, visible player detected, sight blocked by wall, chase expires outside yard. Both avatars passed. A separate real-time Chromium touch start reached camp without errors. No real-device FPS measurement or full natural playtime claim.

## Build 046 · 2026-12-27
Base 3f47f71, CI 52166991093 success. Baseline 107 checks. Node 24 syntax build and all 120 checks passed (13 new navigation/defense/save assertions). Local pinned Three 0.170.0 and Jolt 0.29.0 package mirrors; Chromium 131 headless with SwiftShader from an npm test-only distribution, not a game dependency. Both chapter-browser.cjs routes reached chapter_done (Mara 68 HP; Adam 100 HP; no captured runtime/asset/listener errors).
Both station-browser.cjs A–D routes reached six missions with no position overrides during route. Mara generator/exterior cache; Adam crouched office. Safe approach checkpoint persisted and survived reload; legacy sentinel unchanged. 120 total traversal ascents, all prior NPC collision/sight/recovery checks passed.
New defense-checks.cjs fixtures after each route use deliberate position resets, fixed-step real input slot A; confirmed incoming windup, slot B jump, stagger with no HP loss and respawn at mill with full HP, evidence retained and transient attacks reset. New optional tests/sawmill-physics.mjs uses actual Jolt WASM and geometry, actual PlayerController damage, resolver, and NPC world. Passed saw-table detour, single windup for two guards, valid hit, deflect, retreat and LOS obstruction. Run with pinned test packages available to Node (three@0.170.0, jolt-physics@0.29.0); not part of game runtime. The browser suite is deterministic fixed-step, no physical phone, GPU FPS, full real-time duration, co-op or final animation claim.

## Build 047 · 2026-12-27
Base c38a8cc; CI 52176274260 success. Node 24 baseline 120 checks, final syntax build and all 130 assertions passed. Local pinned Three 0.170.0, Jolt 0.29.0, Chromium 131 headless SwiftShader. Both chapter-browser.cjs routes reached chapter_done (Mara 68 HP, Adam 100 HP; no captured runtime/asset/listener errors). Both extended station-browser.cjs routes completed seven missions A–E without position overrides during route, plus deliberate fixture resets afterward. Mara generator/exterior cache then three mantles and rope descent, pause, reversal, safe detach, quarry evidence and saved return climb after reload. Adam ford/office then three mantles, ridge survey, eastern stepped ground descent and locked lower attachment when rope not deployed. Both preserved original save sentinel; route-specific checkpoint respawn restored full HP and evidence, all 120 previous ascent repeats and both prior NPC/defense suites passed.
Optional tests/rope-physics.mjs uses pinned npm test mirrors (not app dependencies), actual Jolt, player controller and geometry: valid attachment, pause, reversible motion, obstruction blocks progress, reversing away, resumed descent, supported bottom release and return climb/release without damage. Prior tests/sawmill-physics.mjs also passed. Unit tests reject distant attach, mid-rope release, motion through obstruction, ground-level ridge evidence and bypassed rope evidence. Scope: deterministic fixed-step browser and local Jolt, no real phone, full natural playtime, rope swing/load or multiplayer acceptance.

## Build 048 · 2026-12-28
Base 79ad242; CI 52183092751 success; local baseline 130 checks. Syntax build and all 145 Node checks passed. Chromium 131 headless SwiftShader with pinned Three 0.170.0 and Jolt 0.29.0 test mirrors. Both chapter-browser.cjs routes reached chapter_done (Mara 68 HP; Adam 100 HP; no captured runtime/asset/listener errors). Both extended station-browser.cjs routes walked A–F and completed eight missions without position overrides during route. Mara cart accompaniment, Adam attached pulley, both pinned brake, loaded weight, lowered deck and crossed. Approach checkpoint flag and solved deck restored on reload, prior route markers and original save sentinel retained. Prior 120 traversal repeats, NPC/perception, deflection, respawn and saved rope shortcut fixture passed after route acceptance.
New tests/gorge-physics.mjs actual Jolt and PlayerController: deep initial gorge, closed gate physically stops protagonist, invalid mechanism order, rail box cast blocked by an added solid, player obstruction stopped load, resumed travel, additional obstacle/player in hinge sweep prevented lowering, rotating deck position/quaternion matched Jolt, gates opened only after horizontal lock, actual protagonist crossed locked deck unharmed, far bank alone rejected, ordered crossing samples accepted, both solutions and reset/restore verified. Prior rope-physics.mjs and sawmill-physics.mjs passed. Unit tests cover brake/line ordering, route exclusivity, out-of-range pause, obstructed movement, deck lock, bridge proof/bypass rejection and save round trip. Fixed-step and local fixtures only, not a real-time phone performance, co-op or final art/animation acceptance test.

## Build 049 · 2026-12-28
Base 773f11b; local baseline 145 checks. Node syntax build and 153 assertions (8 added) cover shelter/intake proof, invalid early exit and recorder, durable completion. Chromium 131 headless SwiftShader, pinned Three 0.170.0 and Jolt 0.29.0, deterministic station-browser.cjs routes extend A–F to A–H with no position overrides during route. Mara uses recorder and protected path; Adam takes exposed path without recorder. Both complete 11 milestones, demonstrate dynamic rocks fall, closed gate blocks Jolt ray and open gate clears it, single valve insufficient, both valves drain and unlock, cross, read evidence, explicitly finish, resume exploration and reload solved intake/ending with rock bodies cleared. Original campaign sentinel unchanged; prior NPC, defense, ascent and saved rope fixtures run afterward. Original campaign regression separately exercises both legacy routes. No natural playtime, visual grade, actual Android FPS, multiplayer, impact damage magnitude or complete physical fluid simulation claim.

## Build 050
Local syntax build and 162 checks passed including old saves, empty/full quiver persistence and invalid counts. Chromium 131, local pinned dependencies, deterministic station-browser.cjs and chapter-browser.cjs passed both avatars. Mara picks up the bow, hits a camp target, resupplies and completes A–H. Adam completes A–H unarmed. After route completion bow-checks.cjs positions actors and camera for a controlled Jolt test of cancel, guard hit, cooldown, physical cover and recovery. Reload retains six arrows. Camera directions in practice and shooting fixtures are scripted. No physical phone aiming, real-time combat feel, visual quality or multiplayer claim.

## Build 051
Syntax build and 173 Node checks passed (162 baseline). Added gravity, path limit, short obstacle, old snapshot, malformed health and round-trip checks. Local Chromium 131 with pinned dependencies passed both station-browser and chapter-browser for Mara and Adam. Scripted bow fixture after A–H confirms delayed impact, stagger, cooldown, cover, recovery, checkpoint health, second hit, clear Jolt ray after removal, reload with five arrows and one inactive guard, then new run with two active guards. These fixtures aim the camera programmatically. Physical device and multiplayer tests remain open.

## Build 052
Node syntax build and 182 checks passed (173 baseline). Both Chromium suites passed with local pinned dependencies, both avatars and both campaigns. Post-route melee-checks.cjs uses controlled positions and synthetic inputs with Jolt. Adam drew a second guard to investigate, dodged beyond reach without damage, deflected, had a delayed strike blocked by a newly introduced wall, then incapacitated a guard unarmed. Reload preserved zero and two guard health points without bow ownership. Prior ranged fixture and 120 ascent repeats passed. No real-device or visual animation acceptance.

## Build 053
182 baseline and 201 final Node checks passed, as did syntax build. Verified legal pressure state, route mismatch rejection, old save restoration, partial transfer persistence and variable arrow range. Breadth-first enumeration from 8/0/0 gives a seven-transfer minimum for each target. Chromium 131 deterministic tests passed original and preview routes for both avatars. Mara left and reopened the ladder instrument after one pour. Adam reset and solved the latch. A–H, bow draw/cancel/impact, melee and existing traversal fixtures passed. Scripted inputs do not measure natural play duration or real phone UX.

## Build 054
201 baseline and 214 final Node checks passed plus syntax build. Covered legacy credits, invalid snapshots, capacity, shared cost and write failure. Both local Chromium suites passed for Adam and Mara. The post-route lure fixture uses controlled player positions and real Jolt movement. It checks journal crafting, blocked placement outside the yard, delay, one investigating guard moving toward the original point and patrol recovery. Mara reloaded spent supplies and crafted three arrows. Android touch and human difficulty remain untested.

## Build 054+ · Environment, Sawmill D Showcase, Rendering & Animation Pass (local workspace)
- **PASS** `compile_applet` (applet build check succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on all 11 edited/created modules (`slice-art.js`, `terrain-mesh.js`, `sawmill.js`, `first-slice.js`, `quarry.js`, `gorge.js`, `chapter-end.js`, `slice-session.js`, `bootstrap.js`, `lighting.js`, `animation.js`).
- **PASS** `node tests/run.mjs` (exit code 0, **214/214** assertions).
- **PASS** HTTP `200 OK` smoke check on port 3000 after `restart_dev_server`: `/`, `/src/core/bootstrap.js`, `/src/world/slice-art.js`, `/src/world/sawmill.js`, `/src/world/first-slice.js`, `/src/world/quarry.js`, `/src/world/gorge.js`, `/src/world/chapter-end.js`, `/src/world/terrain-mesh.js`, `/src/game/slice-session.js`, `/src/render/lighting.js`, `/src/player/animation.js`, `/public/assets/models/characters/mara_voss_female_adult_04.glb`, `/public/assets/models/characters/adam_kovac_male_adult_05.glb`, `/public/assets/models/characters/rocketbox-anims-female.glb`, `/public/assets/models/characters/rocketbox-anims-male.glb`, `/public/assets/textures/forest_ground_04_diff.jpg`, `/public/assets/textures/weathered_brown_planks_diff.jpg`, `/public/assets/textures/mossy_rock_diff.jpg`, `/public/assets/textures/rock_wall_04_diff.jpg`.
- **NOT RUN** `tests/station-browser.cjs`, `tests/chapter-browser.cjs` (Chromium binary absent under `/home/appuser/.cache/ms-playwright/b` and not in `$PATH`).
- **NOT RUN** `tests/sawmill-physics.mjs`, `tests/gorge-physics.mjs`, `tests/rope-physics.mjs` (no local `node_modules` mirror for `three` / `jolt-physics`).
- **NOT RUN** Real Android FPS/memory profiling (POCO X7 Pro / Lenovo 8 GB tablet), real-time touch playtest, PeerJS co-op over real network, Git commit/push/PR/CI (no `.git` repository in container).

## Build 054++ · Animation Audit, Budgets, Detail Culling & Gorge Grounding Fix (local workspace)
- **PASS** `compile_applet` (build succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on all 13 edited/created modules (`animation-audit.js`, `animation.js`, `budget.js`, `streaming.js`, `debug.js`, `gorge.js`, `quarry.js`, `chapter-end.js`, `sawmill.js`, `first-slice.js`, `slice-session.js`, `bootstrap.js`, `tests/run.mjs`).
- **PASS** `node tests/run.mjs` (**233 PASS / 0 FAIL**, +19 new checks: animation audit matrix honesty, 2D detail hysteresis, corridor slope `<= 48°` across all non-chasm links, finite anchor heights, gorge rim boulder grounding on `z = -309/-341`, and chasm monolith bed depth `<= -21 m`).
- **PASS** HTTP `200 OK` on `/src/player/animation-audit.js`, `/src/player/animation.js`, `/src/render/budget.js`, `/src/world/streaming.js`, `/src/world/gorge.js`, `/src/ui/debug.js`.
- **NOT RUN** `tests/station-browser.cjs`, `tests/chapter-browser.cjs` (no Chromium binary in container), `tests/*-physics.mjs` (no local `node_modules` mirrors), real Android device FPS/memory/screenshots, and git commit/push/PR/CI (no `.git` directory).

## Build 054+++ · Full Asset/GLTF Check, Terrain Chunking & Route Verification (local workspace)
- **PASS** Asset integrity: **28/28** `CONFIG.assets` URLs + **21/21** internal `.gltf` buffer/image URIs returned HTTP `200 OK` (`0` missing).
- **PASS** `compile_applet` (build succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on all 10 edited modules/tests (`terrain-mesh.js`, `firs.js`, `slice-art.js`, `streaming.js`, `slice-session.js`, `sawmill.js`, `first-slice.js`, `quarry.js`, `gorge.js`, `tests/run.mjs`).
- **PASS** `node tests/run.mjs` (**238 PASS / 0 FAIL**, +5 new checks: sawmill guard 0 detour route, windfall crouch/stand clearance, 100% seamless 8-chunk terrain index coverage, terrain chunk culling keeping `activeSector` intact, chunk diagnostics).
- **PASS** HTTP `200 OK` on `/src/world/terrain-mesh.js`, `/src/world/firs.js`, `/src/world/streaming.js`, `/src/game/slice-session.js`.
- **NOT RUN** Chromium headless browser suites (confirmed absent in `/usr`, `/opt`, `/home/appuser/.cache`), Jolt physics fixtures (`tests/*-physics.mjs`, no local `node_modules`), physical Android FPS/memory/screenshots, git commit/PR/CI (no `.git` repository).

## Build 054++++ · Sector C/G/H Storytelling, Camera & Interior Lighting (local workspace)
- **PASS** `compile_applet` (build succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on all 5 edited modules (`lighting.js`, `camera/controller.js`, `first-slice.js`, `chapter-end.js`, `bootstrap.js`).
- **PASS** `node tests/run.mjs` (**238 PASS / 0 FAIL**).
- **PASS** HTTP `200 OK` on `/src/render/lighting.js`, `/src/camera/controller.js`, `/src/world/first-slice.js`, `/src/world/chapter-end.js`, `/src/core/bootstrap.js`.
- **NOT RUN** Chromium browser suites, Jolt physics fixtures, real Android FPS/memory/screenshots, and git commit/PR/CI (container lacks Chromium, `node_modules`, physical Android device, and `.git`).

## Build 054+++++ · Asset Integrity, Texture Anisotropy Cap & Disposal Hardening
- **PASS** Manifest MD5 + byte-length check (`node` + `crypto`): **48/48** declared entries match exact byte sizes and MD5 hashes (`35,364,965` bytes, `0` missing, `0` mismatched).
- **PASS** `compile_applet` (build succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on all 6 edited files (`assets.js`, `renderer.js`, `lighting.js`, `bootstrap.js`, `debug.js`, `tests/run.mjs`).
- **PASS** `node tests/run.mjs` (**242 PASS / 0 FAIL**, +4 new checks: monotonic preset anisotropy progression, `AssetManager` live cap & cache stats contract, HDRI disposal & late-resolution guard, and exact 48-entry `manifest.json` count).
- **PASS** HTTP `200 OK` on `/src/render/assets.js`, `/src/render/renderer.js`, `/src/render/lighting.js`, `/src/core/bootstrap.js`, `/src/ui/debug.js`.
- **NOT RUN** Chromium browser suites, Jolt physics fixtures, real Android FPS/memory/screenshots, independent upstream license/provenance review, and git commit/PR/CI (container lacks Chromium, `node_modules`, physical Android device, and `.git`).

## Build 054++++++ · Plan-Aligned Storytelling Pass (Sectors A, D, E, F)
- **PASS** Grounding & clearance audit (`node`): Camp A props clear of bow lane (`-3, -5 -> -3, -14`); Sawmill D cable ramp, drums, and milled lumber stack `2.8–4.0 m` clear of guard 0 patrol route; Gorge F baseplates and guide pulley flush at `terrainY = 4.000` (`0.55 m` clear of moving counterweight cart).
- **PASS** `compile_applet` (build succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on `first-slice.js`, `sawmill.js`, `quarry.js`, `gorge.js`.
- **PASS** `node tests/run.mjs` (**242 PASS / 0 FAIL**).
- **PASS** HTTP `200 OK` on `/src/world/first-slice.js`, `/src/world/sawmill.js`, `/src/world/quarry.js`, `/src/world/gorge.js`.
- **NOT RUN** Chromium headless suites, Jolt physics fixtures, real Android FPS/memory/screenshots, and git commit/PR/CI.

## Build 054+++++++ · Forest B Readability & Legacy Campaign Color/LOD Parity
- **PASS** Grounding & winding check (`node`): runoff creek ribbon faces `+Y` (CCW) and hugs `sampleChapterHeight + 0.055`; all Forest B props (`forkPost`, `exitPost`, ridge boulders, B->D shortcut stakes) verified grounded with finite terrain heights.
- **PASS** `compile_applet` (build succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on `first-slice.js`, `entities.js`.
- **PASS** `node tests/run.mjs` (**242 PASS / 0 FAIL**).
- **PASS** HTTP `200 OK` on `/src/world/first-slice.js`, `/src/world/entities.js`.
- **NOT RUN** Chromium headless suites, Jolt physics fixtures, real Android FPS/memory/screenshots, and git commit/PR/CI.

## Build 054++++++++ · Real Visual Defect Fixes (Poly Haven GLTF Mounting, UVs, Ferns, Horizon, NPCs)
- **PASS** `compile_applet` (build succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on `slice-art.js`, `first-slice.js`, `sawmill.js`.
- **PASS** `node tests/run.mjs` (**242 PASS / 0 FAIL**).
- **PASS** HTTP `200 OK` on `/src/world/slice-art.js`, `/src/world/first-slice.js`, `/src/world/sawmill.js`.
- **NOT RUN** Visual screenshot verification (no Chromium binary in container), Jolt physics fixtures (no `node_modules`), real Android FPS/memory check (verify `fern_02` 8-cluster cap on `High`), and git commit/PR/CI.

## Build 055 · Foliage, Terrain Shader, PBR Maps, Valley Mist & Camp A Opening Vista
- **PASS** `compile_applet` (build succeeded).
- **PASS** `lint_applet` ("All VELMORA ES modules passed lint.").
- **PASS** `node --check` on `firs.js`, `terrain-mesh.js`, `slice-art.js`, `lighting.js`, `first-slice.js`, `sawmill.js`, `slice-session.js`.
- **PASS** `node tests/run.mjs` (**242 PASS / 0 FAIL**).
- **PASS** HTTP `200 OK` on all 7 modified modules.
- **NOT RUN** Runtime WebGL shader compilation & screenshot inspection (no Chromium binary in container), Jolt physics fixtures (no `node_modules`), real Android FPS/memory check on POCO X7 Pro / Lenovo tablet (especially spruce alpha-test overdraw, hero `Lantern_01` 33.9k tris on `High`, and valley mist fill-rate), and git commit/PR/CI.



## Repeatable Android Device QA Checklist (POCO X7 Pro 12 GB & Lenovo Tablet 8 GB)
No numbers below are pre-filled; record actual readings from the live Debug panel (`?debug=1` or `DEBUG` button) after each change:

1. **Test setup:** Landscape orientation, fresh load of `?chapter=station&debug=1`, disable battery saver, run 60 s warm-up walk from Camp A to Sawmill D before sampling.
2. **Profiles to test:**
   - POCO X7 Pro (12 GB RAM): `High` (target ~60 FPS / `<= 16.7 ms`, `frameBudget.overBudget: false` <= 200k tris / 120 calls).
   - Lenovo Tablet (8 GB RAM): `Low` (confirm playable FPS, `assetStats.anisoCap === 1`, shadows disabled, sun shafts & rain hidden).
3. **Debug panel fields to capture (copy via `Kopírovať stručný` or `Celý JSON`):**
   - `Výkon`: `avgFrameMs`, `fpsEstimate`, `adaptiveScale`, `frameBudget` (`calls`, `callPct`, `triangles`, `triPct`), `assetStats` (`anisoCap`, `sources`, `textures`, `failed`), `gpuEstimate`, `jsHeapMB`.
   - `Svet`: `activeSector`, `streamingQA` (`chunksVisible`, `chunksTotal`, `detailVisible`, `detailTransitions`), `assetsFailed` (must be `[]`).
   - `Animácie`: `animationQA.local.coverage` (expect honest `native / blended / missing` breakdown; note any foot sliding or snapping).
4. **Key route checks (sectors A–H):**
   - Camp A -> Forest B windfall (crouch fits cleanly; standing blocked; no camera clip).
   - Station C manifold pipes, winch, water surface & interior sun-shaft attenuation.
   - Sawmill D showcase: office porch/floor (zero Z-fighting), cutting hall, guard patrol detour around timber stack `[-44, -194]`.
   - Quarry E rope descent & Gorge F flat-rim boulders (`z = -309/-341`) + monoliths rooted in chasm bed.
   - Rockfall G hazard posts/shelter entrance + Intake H overhead manifold, valves & exit beacon.
5. **Lifecycle & input checks:**
   - Toggle `Low -> High -> Low` inside Sawmill office and Intake H (rain must stay hidden when weather is 0; `assetStats.anisoCap` must switch `1 -> 4 -> 1`; shadows must update).
   - Background app for 10 s and resume (no camera FOV/height jump, no WebGL context crash, no stuck touch joystick).
   - Confirm MAX 2 contextual action buttons, manual jump & intentional crouch on touch.

## Build 056 · Real QA JSON Evidence (`2026-12-28`)
- Source: `/public/assets/aistudio/velmora-qa-042-1798450600775_75f99829.json` (`Mara Voss`, `High`, `468×752` portrait, `pixelRatio: 1.25`, `softwareRenderer: false`).
- **PASS on real GPU**: `0` runtime/listener/asset errors, `shaderWarmup` compiled in `62 ms`, `42/42` self-tests, `averageFps: 97.8` (`p50: 8.3 ms`, `p95: 16.7 ms`, `worstMs: 25 ms`, `over33ms: 0`), forest draw calls `55` / `66,214` tris.
- **Defects found & patched in Build 056**: `Lantern_01` (`33,902` tris) dropped & replaced with ~180-tri multi-part procedural lantern; stale `build: '042'` updated to `'056'`; `makeContactShadow()` geometry/material caching + disposal; `loadTexInto()` temp material disposal; redundant shadow casts removed from Camp A barrels & Forest B footbridge planks.
- **Automated checks**: `compile_applet` PASS, `lint_applet` PASS, `node --check` OK, `node tests/run.mjs` **242 PASS / 0 FAIL**.
- **NOT RUN / awaiting user**: Screenrecorder video was not present in workspace (not reviewed); re-test on device in landscape after Build 056 to verify lower Camp A draw-call/stall spikes and lower `gpuEstimate`.

## Build 057 · Screenrecording Visual Audit (`2026-12-28`)
- Video reviewed: `/public/assets/aistudio/1000013352-mensie_b7e2b4f9.mp4` (`468×752`, 37 s).
- Fixed all 7 top visual defects spotted in frames: A-frame archery target stand (`field-bow.js`), removed glowing yellow trail squares for grounded stepping stones, hidden cube `ford_support` boxes under mossy boulders + branch stubs, UV bank-feathered tapered alpine stream, Camp A rear shelter framing + perimeter spruce ring (`secCamp`), two-layer fog-blended mountain horizon, upward-biased spruce foliage normals + fuller lower skirt, and HUD badge `VELMORA · BUILD 057`.
- **Automated checks**: `compile_applet` PASS, `lint_applet` PASS, `node --check` OK, `node tests/run.mjs` **242 PASS / 0 FAIL**.
- **Pending user re-check**: Re-test on device (prefer landscape) to visually confirm all 7 fixes; `crouch_walk` native clip and full swept camera volume near low cover remain open.






## 059 • River sequence

Use the same temple-browser.cjs command as in 058. The temple CI job runs both High and Low. Inspect the Prales, Vodopad, Klenba, Brana059 and Mobil059 screenshots for each. Check the collision survey, four stops, reversed movement during a transit, camera input, return-trip renderer counts, render budgets and spacing of portrait navigation. The browser test controls frame timestamps for repeatability. Do not infer frame rate from its duration. Query parameters `view=forest`, `view=falls`, `view=vault` and `view=gate` open the four views. Use `quality=low` or `quality=high` to choose a profile.

## 060 • Gate and flooded hall

The two temple-browser profiles retain the outer track tests. Each now checks the 201 sampled floor points and 200 camera sweeps through the moving gate, the open and closed centerline, ceiling and relief. Assertions include an intermediate lift, reversing the journey, multiple visits, stable renderer counts after warmup and a new reflection at a stationary viewpoint. Check the images Brana060, Otvaranie, Katakomby, Strazkyna and Mobil060. The test drives frame timestamps. An additional real RAF run on a touch viewport exercised opening, arrival, the meter and closing.

For device profiling, open `temple.html?view=gate&perf&quality=low` or change the profile to `high`. The overlay samples visible-tab RAF intervals and reports average FPS, p95 frame interval, and draw calls and triangles for the most recent frame. It resets after visibility changes. A software browser cannot establish the phone's frame rate or thermal stability.

## 061 · Eclipse Gate
Run `node tests/temple-play-browser.cjs` against a fresh local origin with the same dependencies as the chapter suite. This test takes over the frame clock in the intercepted test response only. CDP touch movement and action taps drive both avatars up the stairs. Keyboard movement carries them through the gate. Assert damage on missed waves, recovery by reload or retry, three dodges, full health, relic and replay. No pose or position teleport in test code. `?view=forest` keeps the six-view rendering checks independent. A real device and sustained mobile FPS remain separate acceptance checks.

## CI baseline · Build 061 · 2026-12-28

GitHub Actions run [52355798124](https://github.com/nosayy/Velmorav2/actions/runs/52355798124), commit `6f26f0a9f23130fe64549d0c5530596263d5e863`:
- `npm run build`: PASS.
- `tests/run.mjs`: 242 PASS assertions, 0 FAIL assertions; core self-tests 42/42.
- Browser jobs: chapter, station, temple High/Low route suite, and temple-play all PASS.
- `temple-play-browser.cjs`: Mara and Adam both completed the scripted touch/jump/seal/gate/failure/recovery/tide/relic/replay path with no captured console or page errors.
- Environment limitation: GitHub Actions Playwright/Chromium is an automated browser test, not a physical Android device test. It does not establish sustained mobile FPS or thermal behavior.
- Gate 0 remains open until the outstanding first-chapter runtime, provenance/license and real-device acceptance evidence is recorded.

## Gate 0 continuation · zero-transform save regression · 2026-12-28

- Commit under test: `db5901f3ea3eafaa39fcf64f6c2bb57a2fc79780`.
- GitHub Actions run [52397055163](https://github.com/nosayy/Velmorav2/actions/runs/52397055163): `npm run build` PASS; `tests/run.mjs` 246 PASS / 0 FAIL.
- New assertions cover save/load round trips for player transforms with all-zero coordinates/yaw and with non-zero coordinates/yaw.
- Browser chapter job PASS. Browser station, temple High/Low and temple-play jobs were still running at the time of this record; do not mark them passed until the run completes.
- Owner-reported Android behavior: smooth overall with occasional minor stutters. No numeric FPS, p95/p99 frame time, thermal or memory measurement was supplied.

## Gate 0 follow-up · Jolt-only character guard · 2026-12-28

Commit `f0c45f0a216764dd117c9061488197eef445be45`; GitHub Actions [run 52397392916](https://github.com/nosayy/Velmorav2/actions/runs/52397392916):
- `npm run build`: PASS.
- `tests/run.mjs`: 247 PASS / 0 FAIL, including the new assertion that character creation refuses an uninitialized non-Jolt backend.
- Browser chapter: PASS for Mara and Adam.
- Browser station: PASS for Mara and Adam.
- Browser temple-play: PASS for both heroes, including touch movement, jumps, seal interaction, checkpoint, failure/recovery, tide dodges and relic.
- Browser temple visual High/Low route: still running at the time of this record.

## Full CI result · 2026-12-28 · Jolt-only character guard

GitHub Actions [run 52397392916](https://github.com/nosayy/Velmorav2/actions/runs/52397392916), commit `f0c45f0a216764dd117c9061488197eef445be45`: **all five jobs passed**.
- Regression: build PASS; 247 PASS / 0 FAIL.
- Browser chapter: Mara and Adam PASS.
- Browser station: Mara and Adam PASS.
- Browser temple-play: both protagonists PASS.
- Browser temple visual route: High and Low PASS.
- Temple scene budget observed in deterministic Chromium/SwiftShader: High maximum 72 draw calls / 164,656 triangles; Low maximum 70 draw calls / 99,024 triangles. Both routes stabilized at 46 geometries / 18 textures. This does not measure phone FPS or thermal behavior.

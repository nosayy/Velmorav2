# Acceptance gates — no false completion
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

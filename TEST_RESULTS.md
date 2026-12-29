# TEST RESULTS

This file records only tests actually executed. Documentation edits are not runtime or gameplay tests.

## Documentation-only changes
- Updated `AGENTS.md` to remove the obsolete catacombs-only direction and establish VELMORA V2 source-of-truth/context-efficiency rules.
- Updated `GEMINI.md` to match the project direction and preservation rules.
- Updated `README.md` to describe the intended VELMORA V2 project and label the master plan as in preparation.
- Re-fetched all three files from `docs/open-world-architecture` and inspected their returned contents.

## Test status at the documentation handoff
- Runtime/build tests: **NOT RUN**.
- Browser tests: **NOT RUN**.
- Physical Android tests: **NOT RUN**.
- Two-device online co-op tests: **NOT RUN**.
- CI status for these documentation commits: **NOT CHECKED**.

## Historical evidence
Older audit and baseline documents contain test results tied to specific historical commits and environments. Those results are not fresh validation of the current branch and must not be presented as such.


## Handoff documentation verification — 2026-12-29
- Created `GPT-6.3-IMPLEMENTATION-HANDOFF.md` with source-of-truth hierarchy, autonomy rules, specialist routing, incremental workflow, status vocabulary, token-efficiency rules and a copy-ready implementation prompt.
- Updated `AGENTS.md`, `README.md`, `PROJECT_STATUS.md`, `DECISIONS_LOG.md`, `MASTER-PLAN-WORKING-DRAFT.md` and `DOCUMENTATION-MIGRATION-MAP.md` to point to the same handoff workflow.
- Documentation content was written and GitHub fetches confirmed the prior specialist plan files. No runtime/build/Android/network tests were run. These edits are not gameplay verification.

## 2026-12-29 — sluice and terrace, build `082eeadf45d617068b4f6d090dd33a2953353da6`

**VERIFIED locally** on Linux, Node 24.24.0, Playwright + Chromium 138.0.7204.0 with SwiftShader. Server: `PORT=8113 node server.js`. Browser suites used `CHROMIUM_PATH` and `VELMORA_TEST_DEPS` pointing to Chromium and local three 0.170.0 / jolt-physics 0.29.0 packages. Deterministic gameplay steps, touch emulation and keyboard movement, no live-device performance measurement.

- PASS `npm run build` and `node tests/run.mjs` (42/42 self-tests and subsequent regression assertions passed). Node 24 rejects the Node 22 CI flag `--experimental-default-type=module`, so the suite ran directly.
- PASS `node tests/temple-play-browser.cjs` at 844×390, low. Mara and Adam from waterfall through seal, waves, Owl and mirrors. Locked wheel before insertion, solid gate on restored `lit`, touch opening, Adam reload mid-lift, walk to terrace, reload, walk back and retry. No captured console or page errors. Inspected Mara's gate, passage and terrace frames.
- PASS `node tests/menu-browser.cjs` including graphics profiles, portrait, both new location labels, Adam slot II terrace resume, pause and settings, legacy Mara slot I left intact.
- NOT TESTED: physical Android, sustained performance, packaged app or two-device CO-OP.

## 2026-12-29 — aqueduct descent and shortcut, build `aecb45a8714b06ed4e1751b41c4f64416d25cedb`

**VERIFIED locally** on Linux, Node 24.24.0, Playwright, Chromium 138.0.7204.0 with SwiftShader. Same local server and pinned Three/Jolt dependencies as the preceding run.

- PASS `npm run build`, `node tests/run.mjs` (42/42 self-tests and subsequent regression assertions), `git diff --cached --check`.
- PASS `node tests/temple-play-browser.cjs` at 844×390 low with deterministic steps. Both heroes from waterfall to terrace, closed grate collision, joystick descent, lever, central uphill return at 100 health, unchanged save bytes, retry versus full reload, return to the hall. Adam also walked up the east ramp while the gate was locked. No captured console or page errors.
- PASS additional local Playwright check on medium, Mara slot II from a seeded terrace save. Touch joystick for the entire new loop, touch lever and camera drag, original save with extra field unchanged. Inspected the illuminated route across the quay. Also inspected Adam on high during development.
- No physical Android, sustained performance or network test. Automatic CI has a shorter browser route than the local gameplay suite.

## 2026-12-29 — Zelené údolie, build `e5e68ddb3dd4dd16a83f3d78e25a9adb3469ce48`

**VERIFIED locally** during this stage on Linux, Node 24.24.0, Playwright and Chromium 138.0.7204.0 with SwiftShader. Server on port 8113, local three 0.170.0 and jolt-physics 0.29.0, deterministic stepping and mobile viewport 844×390.

- PASS `npm run build`, `node tests/run.mjs` (42/42 self-tests and subsequent assertions), `node tests/survey-checks.mjs` (six visit orders, duplicate actions, restore and invalid flags), `git diff --cached --check`.
- PASS `node tests/vale-browser.cjs` after aligning terrain samples and tree positions across profiles. Seeded original terrace saves. Mara low visited ruins first, Adam high visited camp then tower. Both used the arch without pulling the shortcut lever, collected in opposite orders, reloaded mid-quest, used the pause journal, completed at camp, reloaded and returned to the quay. Run speed was within 0.08 of 2.35 before the perk and about 2.703 afterwards. No captured console or page errors.
- PASS `node tests/temple-play-browser.cjs` (separate waterfall-to-quay and return regression, both heroes) and `node tests/menu-browser.cjs` (five profile settings, portrait, slot II resume and pause).
- Additional development check with emulated touch only, medium, Mara slot II seeded with both fragments and a previously earned reward. Replayed claim without increasing XP above 100. Retry restored camp and retained an extra save field and the other slot. Reviewed browser captures of the fork, camp, ruins, tower pickup and pause journal. No physical device or performance inference.
- NOT TESTED: physical Android, packaged build, sustained performance, online co-op or backend reward authority. The local perk is derived from one hero-specific event.

## 2026-12-29 — voluntary ridge encounter, gameplay commit `354db2b3`

Local Linux, Node 24.24.0, Playwright 1.62.1, Chromium 138.0.7204.0 with SwiftShader, Three.js 0.170.0 and Jolt 0.29.0 served locally. Browser tests use scripted inputs and a deterministic simulation clock. These checks do not measure frame rate.

- PASS `npm run build`, `node tests/run.mjs` (42/42 self-tests and subsequent assertions), survey, combat-touch, combat-state, combat-lab-smoke and cryptbound-sentinel Node checks. PASS `git diff --cached --check`.
- PASS Blender 4.3.2 headless GLB export. Three.js loaded all seven clips with 30 tracks each and sampled the animated skeleton and cleaver. Checked the raised blade, recovery seal, drawn bow and close combat in browser captures. Full Blender preview render was outside this check.
- PASS `node tests/ridge-browser.cjs` on low at 844×390, both heroes from a completed survey camp save. Damage 100 → 82, death and camp retry, touch cancellation, pause during hold, retreat and patrol return. Mara slid from bow to dodge without losing an arrow, resumed the draw and dealt 45 on the seal. Adam dodged, dealt 21 on recovery, then 63 and the remaining 16. Both won, regained traversal controls, reloaded at camp with 100 survey XP and revisited the clearing without respawn. No captured console or page errors.
- During development an earlier hit in the pause test affected the dodge assertion. Separated the trials by retreating. A constant arrow flight time also missed the short-range recovery window. Flight time now scales with distance. Final run passed both assertions.
- PASS additional local check on medium, Mara slot II before collecting either fragment, with an emulated gamepad. Disconnect during draw cancelled it with all 12 arrows intact. Victory, journal marker and checkpoint retry persisted with zero XP. Slot I and personal survey claim remained absent.
- PASS `node tests/vale-browser.cjs` during integration, Mara low and Adam high, both survey orders completed at full health with zero enemy swings. PASS `node tests/combat-lab-browser.cjs` after shared IK extraction, both rigs.
- PASS `node tests/temple-play-browser.cjs` for both heroes from the waterfall through the temple, terrace and aqueduct, including shortcut, retry and return.
- NOT TESTED on physical Android, with a physical controller, as a packaged build, under sustained load or online with two players.

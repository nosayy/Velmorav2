> **HISTORICKÝ ZÁZNAM — NIE JE AKTUÁLNY PLÁN HRY.** Tento dokument opisuje starý stav VELMORY a predchádzajúcu expedičnú kampaň. Aktuálny smer od 29. 12. 2026 je výhradne katakombový: zachovať katakomby, Maru, Adama a existujúce katakombové mechaniky. Staré odporúčania o lese, tábore, rieke, píle, lome, tiesňave, kapitolách a starej kampani sa už nevykonávajú. Historické výsledky testov platia iba pre uvedené staršie commity.

# Audit 09 — integration and remaining subsystems (2026-12-27)
Continuation of AUDIT-2026-12-27.md. Static review only; bootstrap inspected through selected integration excerpts, not exhaustive.
- src/core/bootstrap.js (42,982 characters): central composition root owns boot, menus, save/restore, networking, fixed/render callbacks, QA, shader warmup. Existing separation into modules is useful, but new NPC, sector lifecycle and mission logic should live in dedicated systems rather than expanding bootstrap. Save restore uses checkpoint spawn and prerequisite flags. Flight recorder retains 600 samples at 10 Hz. Verify host authority and lifecycle in full review.
- src/input/keyboard.js: global keydown handler queues actions without checking enabled; prevents Tab/Space/arrows globally. Disable/blur clears held keys but not queued actions. Scope input to gameplay and modal focus; reset all intent on transition.
- src/input/gamepad.js: deadzone and edge detection implemented; previous button state persists across disconnect, no explicit reset or remapping. Verify nonstandard mappings and reconnect.
- src/render/lighting.js: HDRI PMREM, rain particles, fog, directional shadow focus, weather intensity control. Shadow update can exceed nominal 30 Hz when movement condition triggers; measure before tuning. Fixed shaft coordinates and player-centered rain need sector/indoor awareness. Full dynamic time-of-day not implemented here. Preserve atmospheric quality.
- src/ui/trail.js: six fixed landmarks and linear north-south route, coordinate clamping and hardcoded goal positions. Cannot represent expanded branching geography. Replace with shared authored landmark/route data, discovery state, elevation and optional navigation assistance.
## Acceptance additions
Test input cancellation, modal focus, controller disconnect/reconnect, indoor weather, sector transitions, discovered map accuracy and alternate routes. No protagonist rig changes. No runtime test or gameplay change in this block.
## Next
Complete world geometry and remaining asset/animation inspection; research comparable adventures; persist mechanics matrix and detailed redesign before implementation. Existing audit remains partial.

## Follow-up verification · 2026-12-28

- Keyboard action queues are now cleared on disable and blur via `_resetIntent()`; the old inactive-key queue finding is resolved.
- Touch `touchcancel`, blur, orientation change and hidden controls clear joystick, look pointer and both queued contextual actions; the old queued-touch-action finding is resolved.
- Gamepad input resets when no connected pad is found and initializes button edges on a newly detected pad; disconnect/reconnect edge-state finding is resolved in current source.
- Regression suite now covers these cases and the Jolt-only character creation guard. Latest run [52397392916](https://github.com/nosayy/Velmorav2/actions/runs/52397392916) has 247 PASS / 0 FAIL in the completed regression job. Browser jobs were still in progress at note time.
- Remaining integration work: strict network event/snapshot schemas and real co-op authority/reconnect; dynamic weather/sector awareness; data-driven discovered map; real-time device and human acceptance. No new gameplay was added in this audit pass.

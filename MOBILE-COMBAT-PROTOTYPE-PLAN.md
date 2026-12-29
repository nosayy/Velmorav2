# Mobile Combat Prototype — Runtime Audit & Implementation Plan

Status: engineering plan based on the current `docs/open-world-architecture` branch. This document does not claim that combat or the new combat HUD is implemented.

## 1. Audit of the current runtime

The active runtime is still the temple/crypt traversal and puzzle prototype. It is not yet an open-world combat runtime.

### Existing input path

- `temple.html` owns the current touch HUD: one left joystick, one right camera-look zone, and two contextual action buttons.
- `src/input/router.js` combines keyboard/mouse, touch, and gamepad intent into one frame intent.
- `src/input/touch.js` tracks one joystick touch ID and one camera-look touch ID independently. It supports simultaneous movement and camera drag, queues the two action buttons, and resets input on blur, orientation change, touch cancellation, and when gameplay is hidden.
- `src/camera/controller.js` already exposes `applyLook(dx, dy)`, sensitivity, pitch limits, collision-aware camera placement, and an `aimMode` camera option.
- `src/player/controller.js` owns movement, crouch, jump, turning, health, and physics. It has no attack, stamina, block, dodge, weapon, target-lock, or damage model.
- `src/temple/play.js` interprets the two touch slots as puzzle interaction / jump and crouch. Those meanings must not be silently repurposed as combat actions inside the temple runtime.

### Important limitations found

1. The current two action slots are tap/edge actions. There is no held-aim lifecycle, charge attack, continuous block, or explicit release callback.
2. The current touch layer is specialized for the temple HUD. It should not become the permanent combat implementation by adding many unrelated conditionals.
3. The current camera has an aim FOV mode, but no combat target selection, reticle, aim-assist, shoulder swap, or bow-specific aiming behavior.
4. The player controller has no combat state machine. Adding damage directly to movement code would couple unrelated systems and make co-op authority harder later.
5. The existing controls and puzzle interactions are working project behavior and must remain regression-tested.

## 2. Target combat interaction

Keep the mobile layout readable in landscape:

- Left: movement joystick.
- Right: camera drag and aiming area.
- Contextual action cluster: no more than three primary combat actions visible at once.
- Pause and contextual world interaction remain separate from the combat action cluster.
- All controls must support simultaneous joystick + camera + action input without stealing one another's touch.

### Mara

- Hold Aim to enter bow-aim mode; release to leave aim mode.
- Drag the right side to adjust aim while the left joystick remains usable.
- Tap Fire to request a shot.
- A shot is accepted only when the bow is ready, ammunition is available, and the player is allowed to fire.
- Cancel aim without spending ammunition.
- Dodge is a separate contextual action.
- Bow raise, nocking, draw, aim, release, follow-through, and return-to-idle animation must eventually drive the real projectile/ammunition state; animation alone must never create a hit.

### Adam

- Tap Light Attack for a responsive basic strike.
- Use a separate Heavy Attack gesture/button only when the weapon and stamina state allow it.
- Dodge remains available as a contextual action.
- Defer block/parry until the basic movement, camera, attack timing, and dodge loop feel good on real devices.

## 3. Recommended architecture

Do not place combat rules inside `TouchInput` or `PlayerController`.

Introduce a dedicated combat input adapter (proposed: `src/input/combat-touch.js`) that translates touch lifecycle into semantic intents:

- `aimStarted` / `aimHeld` / `aimReleased`
- `firePressed`
- `lightAttackPressed`
- `heavyAttackStarted` / `heavyAttackReleased` if charge is retained after testing
- `dodgePressed`
- `interactPressed`

Keep the existing `InputRouter` and `TouchInput` intact until the adapter has focused unit/browser tests. The adapter should own only combat-specific controls and forward camera deltas through the existing camera callback.

Combat itself should be separate modules, introduced only when there is a real playable combat scene:

- `CombatController`: legal action transitions, cooldowns, stamina, hit windows.
- `WeaponSystem`: weapon configuration and attack definitions.
- `ProjectileSystem`: projectile spawn, travel, collision, and impact events.
- `TargetingSystem`: candidate filtering and optional soft aim assistance.
- `CombatHUD`: presentation of current semantic actions, not gameplay authority.

For future co-op, clients submit action intent; the authoritative host/server validates ammo, stamina, cooldowns, hit results, and rewards. Do not trust client-reported damage or projectile hits.

## 4. Safe implementation stages

### Stage A — input-only sandbox

Build a separate small test page or isolated scene that uses the production touch adapter but does not alter the temple gameplay loop.

Acceptance checks:
- joystick + camera drag work simultaneously;
- a third finger can activate an action without interrupting either ongoing touch;
- each control responds only to its own touch identifier;
- releasing one finger does not cancel the other active controls;
- touchcancel, blur, app pause, and orientation changes clear every held state;
- no accidental camera movement starts from touching an action button;
- controls work in both left- and right-handed layouts;
- keyboard and gamepad behavior remain unchanged.

### Stage B — one slow enemy

Add a minimal test arena and one deliberately slow enemy. Test player movement, camera readability, enemy telegraph, dodge timing, hit feedback, and recovery. No loot, crafting, skill trees, or co-op expansion yet.

### Stage C — Mara bow loop

Add one target dummy and a real projectile path. Verify aim entry/exit, cancel without ammo cost, shot acceptance, ammo decrement, collision, impact feedback, and the complete bow animation sequence.

### Stage D — Adam melee loop

Add one melee weapon and a small set of attack timings. Verify range, facing, hit window, recovery, dodge, and stamina rules.

### Stage E — assist and accessibility

Tune optional aim assistance, camera sensitivity, invert-Y, button size/opacity/placement, vibration, hold/toggle aim, and left-handed layout. Assistance must improve usability without turning every shot into an automatic hit.

### Stage F — two-device co-op and Android profiling

Only after single-player controls are stable: validate host authority, latency, simultaneous actions, disconnect/reconnect, and character-specific ammunition/stamina. Profile real Android devices under Low and High graphics profiles, including thermal behavior and sustained frame pacing.

## 5. Regression and device test requirements

- Keep all existing temple movement, traversal, puzzle, save, pause, and graphics-profile tests passing.
- Add deterministic tests for touch identifier ownership and held-action release.
- Add browser multi-touch tests where supported, but do not treat emulation as proof of physical-device behavior.
- Test at least one lower-end and one representative Android device in landscape.
- Record device model, Android version, browser/WebView, graphics profile, frame pacing, and observed input failures.
- A green GitHub Actions run is not an Android device sign-off.

## 6. Explicit non-goals for this prototype

- No full open world yet.
- No large enemy roster or boss progression.
- No inventory, crafting, skill-tree, or loot economy implementation in this input prototype.
- No production online co-op implementation.
- No changes to the existing temple action meanings.
- No assumption that the current decorative/menu bow is a functional weapon.

## 7. Definition of done for the first prototype

The first prototype is complete only when a player can move, rotate the camera, aim or attack, and dodge at the same time on a real Android device; touch cancellation never leaves an action stuck; and the temple regression suite remains green.


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

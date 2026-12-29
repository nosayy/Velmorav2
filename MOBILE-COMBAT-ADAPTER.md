# Combat Touch Adapter — First Isolated Prototype

Status: isolated input foundation implemented; not connected to the active temple runtime or a playable combat scene.

## Files

- `src/input/combat-touch.js` — dedicated Pointer Events adapter for future combat actions.
- `tests/combat-touch-checks.mjs` — deterministic Node test using synthetic pointer events.

## Supported semantics

- `aim` and `heavy` are held actions with start/end/cancel phases.
- `fire`, `light`, and `dodge` are tap actions emitted once on pointer down.
- `#combat-look-zone` receives camera drag independently from action buttons.
- Pointer IDs are tracked independently, so releasing the camera finger does not release aim.
- Blur, orientation change, hidden document, pointer cancellation, disable, and dispose clear held states.

## Integration boundary

This module deliberately does not own movement, camera sensitivity, weapon rules, ammunition, stamina, hit detection, or animation. A future combat scene can compose it with the existing movement input and camera controller. The temple's two puzzle action slots remain unchanged.

## Verification

Run:

```sh
node tests/combat-touch-checks.mjs
```

This is a deterministic adapter test, not a physical Android-device test. The module is not yet enabled in the shipped game.


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

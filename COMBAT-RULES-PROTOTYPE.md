# First Combat Rules Module

Status: deterministic combat rules implemented and covered by automated tests. This is a gameplay-logic foundation, not a rendered or playable combat arena.

## Hero differences

- **Mara Voss:** aim, draw, fire, finite arrows, projectile travel time, damage applied on impact, free aim cancellation.
- **Adam Kováč:** stamina-costing light attack and chargeable heavy attack with different damage and cooldowns.
- **Both:** dodge with stamina cost and a short invulnerability window.

## Enemy test target

The initial target has 60 health and one readable wind-up attack. The combat model resolves the attack after its wind-up; a timed dodge avoids it.

## Integration boundary

This module does not yet include collision queries, attack range, animation events, hit reactions, AI perception, camera aim assist, UI or network authority. Those must be connected in the combat-lab scene after the rules are validated. It is not imported by the active temple runtime.

## Test

```sh
node --experimental-default-type=module tests/combat-state-checks.mjs
```


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

# VELMORA V2 — first enemy: Cryptbound Sentinel

**Status:** IN PROGRESS. Optional solo prototype in the northern clearing of Zelené údolie on the development branch.
**Design status:** original proposal for the first enemy; final creature identity and art direction remain subject to approval.

## Identity and gameplay role

The Cryptbound Sentinel is a slow, armoured melee guardian that patrols the two beacon pillars north of camp. It teaches players to read enemy intent, manage spacing, dodge a committed swing, and punish recovery. It is not a boss and should be a fair first encounter for both Mara and Adam.

## Visual direction

- Approximately 2.25 m tall, broad shoulders, narrow waist, heavy asymmetrical iron plates.
- Hooded skull, dim ember eyes, weathered ivory, dark leather and faded mourning cloth.
- Rusted cleaver in the right hand; grounded ancient-fantasy silhouette.
- Moderate geometry and strong silhouette readability for mobile rendering.
- Current generator is a procedural blockout. Sculpted detail, UV textures, retopology and final polish are future art passes.

## Blender asset pipeline

Run from the repository root with Blender 4.x:

```bash
blender -b --python tools/blender/create_cryptbound_sentinel.py
```

Add `-- --glb-only` for a headless GLB export. The game loads `public/assets/models/enemies/cryptbound_sentinel.glb` on approach. Full export outputs follow.
- `artifacts/cryptbound_sentinel.blend` — editable Blender scene and rig.
- `artifacts/cryptbound_sentinel.glb` — character, rig, materials and animation clips.
- `artifacts/cryptbound_sentinel.png` — preview render.

Rig bones cover root, pelvis, spine, head, arms, hands, legs and feet. Named clips: `Idle`, `Patrol`, `Alert`, `Chase`, `Attack`, `Hit`, `Death`.

## AI behaviour contract

`src/enemies/cryptbound-sentinel.js` is a deterministic state machine. The scene adapter supplies distance, line-of-sight, noise, target position and arrival flags. The module returns movement/animation intents; it does not own physics, navigation, hitboxes, player damage, networking or scene objects.

States: `patrol`, `alert`, `investigate`, `chase`, `attack_windup`, `attack_recovery`, `search`, `return`, `hit`, `dead`. Melee damage is signalled only on the release frame and is revalidated against current range and line-of-sight. A player who dodges out of reach or breaks line-of-sight during the telegraph receives no hit. The game adapter must still validate the actual weapon hit volume and player collision before applying damage.

## Initial combat tuning

| Property | Starting value |
|---|---:|
| Health | 100 |
| Sight range | 10 m |
| Hearing range | 14 m |
| Melee reach | 1.8 m |
| Attack telegraph | 0.72 s |
| Recovery | 1.05 s |
| Damage | 18 |
| Lose target / search trigger | 3.2 s |

These are prototype values, not final balance. The attack is deliberately dodgeable: range and line-of-sight are checked again at release, not only when the wind-up begins.

## Combat references checked on 2026-12-29

- [Guerrilla on Horizon Zero Dawn machine design](https://blog.playstation.com/?p=188879) discusses individual components and weak points. [Guerrilla on Horizon Forbidden West combat](https://blog.playstation.com/2021/12/06/horizon-forbidden-west-outsmart-your-enemies/) describes conveying attack intent through poses and movement. VELMORA uses a raised cleaver, a warning arc and a cyan seal after the swing. Both heroes get a timed ×1.5 bonus on a valid hit during recovery. The seal indicates timing. It has no separate precision hitbox.
- [Monster Hunter Now mobile bow controls](https://scopelyexplore.helpshift.com/hc/en/15-monster-hunter-now/faq/2277-bow/) allow evasion during a draw. In VELMORA, release the bow thumb over Úskok to dodge and keep the partial draw for the next hold. A cancelled pointer or pause discards the draw without spending ammunition. Adam can evade using the same second slot, then tap for a quick cut or hold for a heavy strike.

## Branch prototype and remaining production gates

The solo adapter uses direct pursuit within a cleared patrol area, static sight rays, a Jolt capsule and a weapon volume sampled from the animated cleaver. Mara uses directional aim assistance and travelling arrows. Adam uses facing, range and visibility checks. Retreat past the beacons to disengage. The encounter resets when the guard resumes patrol. Victory emits `enemy:defeated` and stores `sentinelDown` in the current local campaign checkpoint. It grants no personal XP or loot. Survey progress is independent.

Still open before production integration are physical Android checks, final collision and art review, more general navigation and hearing, loot design and authoritative two-device combat. The optional branch prototype does not clear these gates.

## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

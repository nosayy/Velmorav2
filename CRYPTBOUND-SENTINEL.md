# VELMORA V2 — first enemy: Cryptbound Sentinel

**Status:** isolated first-enemy prototype, not yet integrated into the temple runtime.  
**Design status:** original proposal for the first enemy; final creature identity and art direction remain subject to approval.

## Identity and gameplay role

The Cryptbound Sentinel is a slow, armoured melee guardian that protects an ancient crypt passage. It teaches players to read enemy intent, manage spacing, dodge a committed swing, and punish recovery. It is not a boss and should be a fair first encounter for both Mara and Adam.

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

Expected outputs:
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

## Integration gates

Before main-game integration: verify the Blender GLB imports through `AssetManager`; inspect all clips on the actual skeleton; add authored collision capsules and weapon hit volume; connect navigation/perception; validate player damage against physics; add death/loot events; and test on a physical Android device. Co-op enemy decisions must later be authoritative on the host/server so both clients observe the same attacks and damage events.


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

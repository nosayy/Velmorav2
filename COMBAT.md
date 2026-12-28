# Combat and stealth
Occasional encounters support tension, not constant arena waves. Human scavengers and environmental hazards are initial candidates; no unexplained magical golem requirement. Telegraph attacks, use readable hit reactions, cover, line of sight, hearing, investigation, search and disengagement. Provide avoidance routes where appropriate. Combat uses validated hit detection, cooldowns, animation synchronization and accessible difficulty. Equipment and enemy counts require playtest balancing. No gore requirement. Test damage, death, checkpoint recovery and host authority.
## Píla · pracovný návrh prvého stretnutia
[Installation Vista, distraction](https://ns1.tombraiders.net/stella/walks/TR10walk/details/installation-vista-3.html) a [supply depot](https://www.vps.tombraiders.net/stella/walks/TR10walk/details/installation-vista-4.html) ukazujú význam viditeľného krytu, odlákania a prekvapenia zozadu. Vlastné riešenie pre Velmoru využíva hluk drevárskeho zariadenia, cestu lesom a obranu kontextovou akciou. Žiadna povinná likvidácia hliadok. Kritériá sú v CHAPTER-01.md.

## Build 046 prototype
Guard windup is visible and localized; only one guard starts a windup at a time. Contextual deflect interrupts and briefly staggers; moving out of reach or behind a collider cancels impact. Actual damage uses PlayerController.damage after range, elevation, sight and awareness validation. No mandatory kills or extra gameplay button. Attack parameters remain provisional; temporary NPC arm motion is not a final combat rig. Dodge, audio, hit animation, difficulty, cover AI and host authority remain open.

## 050 · Field bow prototype
Optional bow at the supply crate left of the camp radio, eight arrows, unlimited resupply at that crate. Practice board beyond crate. While manually crouched and stationary with no higher priority action, slot A (E) enters aim. Drag/look to aim, A fires, B (F) cancels. Movement while aiming is allowed. Outside aim, moving restores the normal crouched jump slot. Slot B stands when outside aim. Jump, stance changes, defense prompts, traversal, pause and checkpoint reset cancel aim.
Camera-center Jolt ray followed by a second ray from the player, including dynamic bodies. Maximum range 35 m, delay 0.85 s, four-second guard stagger and nearby investigation of impacts in the mill yard. Temporary straight trace, instantaneous hit resolution and temporary bow meshes. No ballistic arc, permanent enemy removal, crafting, hand animation or co-op authority yet.

## 051 · Flight and patrol outcomes
The center camera ray selects a direction from the crouched archer. The arrow now travels at an initial 48 world units/s under the shared gravity, with a 35 m path budget. Each fixed step sweeps the entire segment against static and moving Jolt bodies. The reticle does not compensate for drop. One hit spends one of the guard's two health points and staggers for four seconds. The second removes the guard from combat, including its inner collision body. Other guards may investigate the impact. The unarmed path remains available.

## 052 · Close combat in the sawmill
When facing a reachable guard within 1.8 m, use A / E to strike. A visible incoming attack has priority. Stand still to deflect, or move while standing and press A / E to commit to a half-second sprint in that direction. Slot B remains jump during these prompts. The dodge uses regular Jolt movement and collision, with no invulnerability. A late or obstructed dodge can fail. The .18 s strike rechecks the same target, facing, elevation, range, line of sight and attack phase. One hit spends one guard health point, with 1.1 s stagger. A new strike requires .82 s recovery. No weapon required. Alerting one guard can draw the other to the last sighting within 19 m. Each still needs its own detection to chase.

## 053 · Variable draw
Aiming starts drawing automatically. Tap the existing fire action at any point. Over 0.95 seconds the ring fills, launch speed rises from 29 to 48 world units/s and maximum path length from 14 to 35 m. Recovery varies from 0.55 to 0.85 s. No forced release, no extra button. Cancel loses draw without consuming ammunition. These are tuning parameters.

## 054 · Lure
Plant through the journal while grounded in the mill yard. The sound originates at the placement point after four simulation seconds. Only the nearest living guard still on patrol within 20 m investigates for about five seconds. Sight and other noises can redirect him. Pursuit and search remain active. The generator and arrow impacts retain their area response.

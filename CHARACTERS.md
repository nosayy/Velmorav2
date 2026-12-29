# Characters — proposed names
Mara Voss: field archaeologist, observant, resourceful, cautious about irreversible damage. Adam Kováč: expedition engineer, practical, initially trusts instruments more than historical evidence. Both playable with equivalent traversal and combat capability; distinct dialogue and cosmetic identity, no mandatory character-specific puzzle in solo. Dr. Elena Ward: expedition leader, conceals activation risks, ultimately must confront consequences. Supporting survivors provide human stakes, not constant escort missions. Character models must be original, adult, realistically proportioned, rigged and licensed. Companion appears only where narrative requires in solo; co-op partner takes second protagonist role.
## Expedition rigs · build 061
Mara's refreshed silhouette uses a fitted jade sleeveless field top (not a long-sleeved shirt), a worn leather harness, field cases, continuous boot soles and a brass-capped document tube. Her adult proportions have a fuller chest contour with restrained, gait-driven secondary motion. The sleeveless cut is rendered by the character tailoring shader; the editable Blender source also defines the enlarged chest contour and wider support morphs. Adam uses an ochre work vest with a survey canister and a rolled blanket. Each pack has a split-sun clasp and side lantern. The runtime shares one skeleton per character with the face and the weighted expedition mesh. The loaded MIT avatar supplies its head, hair, maps and bone transforms. Its original body is removed before rendering.

The Blender source pipeline is optional for contributors. Run from the repository root with Blender 4.3.2, Three 0.170.0 and Playwright installed for development. It writes temporary files to /tmp. No Blender or Node dependency ships to players.

1. Run `node tools/unpack-heroes.mjs` to expand the original meshopt streams.
2. Run `blender -b -P tools/expedition.py` to generate the lightweight equipment and body GLB and the 30 additive motion layers per hero. Key poses are defined in tools/motion.py. Runtime tailoring uses the original UVs plus bind-space panels.
3. With the local server running on port 8113, run `node tools/sample-heroes.cjs` to sample poses from the actual game rig, then `blender -b -P tools/bake-heroes.py` to create the editable Blender actions and pack the images. Select the armature and switch actions in the Action Editor. Adjust the playback range to the selected action. Blender colors approximate the in-game shader.

Mara's upper jacket has two support shapes. A damped spring uses vertical acceleration sampled from Spine2, integrating in substeps of at most 1/180 second with a 16 mm bound. It has no influence on capsule size or movement speed. Pose data in Blender is sampled at 30 Hz. Gameplay evaluates the live skeleton.

Movement, jump and landing, rope, ledge, mantle, dial, picking up the eye, injury, bow and close combat use runtime layers. The dodge uses a compressed evasive stance. A full somersault is authored only in the Blender export. Swimming, diving, crawling, wall climbing, balancing, sliding, torch lighting, lever and pushing poses are authoring assets. They do not establish corresponding new playable systems. Existing walk and crouch capture remains the locomotion base. The clips need further contact and transition review on device.


### Mara · runtime contour refinement
The current expedition rig receives a small 10 mm bind-space outward contour adjustment on the fitted upper jacket, applied after skinning in `src/player/expedition.js`. It reuses the existing skeleton and does not change collision, capsule dimensions, locomotion or Adam. The existing `SupportUp` / `SupportDown` morph targets and damped Spine2 spring remain the secondary-motion system (16 mm maximum). This is a runtime shader fit layered over the current Blender export; it does not replace or overwrite the Blender source. Visual balance and motion still require a real-device review.


### Mara · sleeveless redesign and secondary motion · build 062
- Runtime tailoring changes the upper garment to a sleeveless jade field top with exposed shoulder/upper-arm area and narrow harness-compatible straps. The shader change affects Mara only.
- The fitted chest contour is increased from 10 mm to 24 mm at runtime. The Blender source contour is increased from 70 mm to 70 mm, with SupportUp/SupportDown morphs widened from 16 mm to 32 mm.
- The runtime spring now combines Spine2 acceleration, gait phase (walk/jog/sprint/wade/stealth), airborne vertical speed and landing impulse. The spring remains bounded to 32 mm and is integrated in substeps no larger than 1/180 s. No extra bones, physics bodies, collision changes or changes to Adam are introduced.
- The current committed expedition GLB has not been regenerated in this environment because Blender is unavailable. Runtime changes use the existing exported support morph targets with a higher bounded influence; the Blender source changes take effect on the next asset regeneration. Verify the sleeveless cut and chest silhouette on the Android build before treating the art pass as final.


### Mara · full-rib breathing · build 062
Mara now has a continuous, low-amplitude inhale/exhale cycle (about 3.35 seconds) while idle, moving or aiming. Runtime gently layers the breath across Spine1 and Spine2 and drives BreathIn/BreathOut morph targets when present. The Blender source now authors those two whole-rib-cage shape keys, alongside the fuller adult chest contour. The current GLB must be regenerated for the morph-target portion to become available; bone-based breathing is active in the runtime now.

The archer-pose main-menu presentation (bow raised toward an off-screen threat, breathing loop) is recorded as a later presentation task. It is intentionally not being implemented yet: enemy art and combat presentation are not ready, and the menu should not imply enemies already exist.


### Mara · visual refinement follow-up · build 062
The player-facing menu now presents **Brána zatmenia** as the single new-campaign entry; the duplicate legacy “Hlavná kampaň” start button was removed. The chapter label identifies Brána zatmenia as the main campaign. Mara's runtime face material receives a restrained warm skin correction while retaining the original face texture and identity. The fitted jade top's V opening is lowered and widened slightly, and the runtime chest contour is increased from 24 mm to 34 mm. This remains a shader-based garment treatment, not a separately modelled tank-top mesh. The Blender GLB has not been regenerated; final garment fit, face appearance and silhouette still require visual review in the browser and on Android. Adam's materials and rig are unchanged.


### Mara Voss · fitted jade tank-top and breathing export · 2026-12-29
- Mara's expedition GLB now includes a distinct skinned mesh node named `Wayfinder • Jade Tank Top`, with a fitted torso shell, hem edge and two shoulder straps. It follows the existing `Bip01 Spine2` rig and adds no bones or physics bodies.
- The body mesh retains four named morph targets: `SupportUp`, `SupportDown`, `BreathIn`, and `BreathOut`. Runtime resolves targets by name rather than relying on numeric index order. Breathing remains independent of locomotion and aiming state.
- Export: Blender 4.3.2, workflow run `52405126432`, model commit `c0ebc26a0d95220c8fb1f6b0d8a3bab19ae6b351`. Visual fit/clip review is still required on the live game and Android.


### Mara · Blender bow asset and archery animation · planned
- Create an original, game-ready 3D bow for Mara in Blender. Fit its grip, limbs, string and arrow attachment to her existing hand rig; keep the bow as a separate reusable skinned/rig-following asset where practical.
- Author the full archery sequence on the existing Mara rig: reach/draw bow, raise it, nock an arrow, draw the string, aim/hold, release, follow-through and return to relaxed idle. Include clean transitions and a breathing-compatible aim hold.
- Preserve the existing skeleton and character identity; avoid extra runtime physics bodies. Validate hand contact, string/arrow alignment, animation blending and mobile performance.
- The bow-and-aiming presentation is a later main-menu milestone, after the enemy and combat presentation are ready. Do not restore the awkward forced-draw menu pose before the authored animation is complete. Adam remains unchanged.


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

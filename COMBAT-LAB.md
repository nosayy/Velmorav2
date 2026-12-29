# VELMORA Combat Lab

A separate Three.js browser scene for testing the first combat loop without changing the temple prototype.

## Open

Serve the repository over HTTP (ES modules and CDN imports require a web server), then open `/combat-lab.html?hero=mara` or `/combat-lab.html?hero=adam`.

## Controls

- Drag the right side to rotate the camera.
- Mara: hold Aim, tap Fire, or Dodge.
- Adam: tap Light Attack, hold/release Heavy Attack, or Dodge.
- Switch heroes with the links at bottom left.

## Character assets

The lab now loads Mara and Adam through the same `AssetManager`, `createCharacterRig`, expedition outfit and retargeted animation pipeline as the temple game. This replaces the original primitive hero mannequins with the repository's actual skinned character rigs.

The bow and sword attached to the hand bones are still temporary geometry proxies, not the final Blender weapon assets. The lab now drives the existing authored pose library for Mara's aim/draw/release sequence and Adam's strike, plus the roll dodge and downed state. These are the current project pose clips sampled onto the production rigs; they are not yet new Blender-authored weapon-specific animations.

## Scope and limitations

The enemy remains a primitive-mesh target. The lab does not yet include production physics collision, real weapon hitboxes, full enemy AI/perception, hit-reaction animation, audio, save data or co-op authority. The temple runtime remains unchanged.

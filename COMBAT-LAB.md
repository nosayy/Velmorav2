# VELMORA Combat Lab

A separate Three.js browser scene for testing the first combat loop without changing the temple prototype.

## Open

Serve the repository over HTTP (ES modules and GLB-free CDN import require a web server), then open `/combat-lab.html?hero=mara` or `/combat-lab.html?hero=adam`.

## Controls

- Drag the right side to rotate the camera.
- Mara: hold Aim, tap Fire, or Dodge.
- Adam: tap Light Attack, hold/release Heavy Attack, or Dodge.
- Switch heroes with the links at bottom left.

## Scope and limitations

This is a primitive-mesh combat sandbox. It connects the isolated pointer adapter to deterministic combat rules and visualizes the projectile, enemy health, player health and stamina/arrows. It does not yet load the final Mara/Adam character rigs, bow asset, animation clips, physics collision, hitbox geometry, production enemy AI, audio, save data or co-op authority. The temple runtime remains unchanged.

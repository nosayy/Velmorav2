# Asset catalog — inventory and procurement

**058 • temple**. [Separate art inventory](public/assets/temple/manifest.json) records the original eclipse relief, binary size and SHA-256. From the project root run `blender -b --factory-startup --python tools/carve.py` to rebuild it. Runtime uses the existing Poly Haven rock_wall_04, mossy_rock and forest_ground_04 texture sets below. Leaf and patina maps are generated locally. The earlier 48-file inventory is unchanged.

2026-12-28 (verified locally via Node `crypto`). See `ASSET-AUDIT.md` and `public/assets/manifest.json` for exact local paths, source URLs, recorded hashes and sizes. **48/48 declared files match both exact byte lengths and exact MD5 checksums (`35,364,965` bytes, `0` missing, `0` mismatched).** All **28/28** `CONFIG.assets` URLs and **21/21** internal `.gltf` buffer/image URIs also returned HTTP `200 OK` on port 3000. Independent upstream licensing/author review and visual integrity checks remain open before public release.

Three additional non-manifest files exist inside `public/assets/`: `manifest.json` itself and two uploaded project prompt text files under `public/assets/aistudio/` (not loaded by runtime).
## Existing inventory
| Asset | Source recorded | Status |
|---|---|---|
| `forest_ground_04`, `mossy_rock`, `rock_wall_04`, `weathered_brown_planks` | Poly Haven (1K JPG) | 16 files; exact bytes & MD5 verified. Explicit per-entry license/author metadata still missing from manifest |
| `mountain_sky_1k` | Poly Haven `kloofendal_48d_partly_cloudy_puresky_1k.hdr` | Exact bytes & MD5 verified. Explicit license/author metadata missing from manifest |
| `boulder_01`, `Lantern_01`, `Barrel_01`, `fern_02`, `dead_tree_trunk` | Poly Haven (1K glTF) | 25 files; exact bytes & MD5 verified; manifest declares `CC0 1.0` |
| Mara Voss (`mara_voss_female_adult_04.glb`) & Adam Kováč (`adam_kovac_male_adult_05.glb`) | Microsoft Rocketbox converted GLB | Exact bytes & MD5 verified; local `LICENSE-ROCKETBOX.md` (MIT) and `CREDITS.md` present. Note: `CREDITS.md` links to missing local `LICENSE` for the conversion pipeline; provenance review pending |
| Shared female/male clips & two crouch idle GLBs | Rocketbox derivatives | 4 files; exact bytes & MD5 verified; independent distribution terms review pending. 11 native mocap clips remain missing (`src/player/animation-audit.js`) |
## Chapter 01 procurement queue
No candidate below is an acquired or licensed asset. Reuse existing kits before acquiring more. Build collision-first greybox and validate gameplay before final art.
| Sector | Required kit | Reuse |
|---|---|---|
| Camp | Tent, crates, radio, field gear | Lantern, barrel, planks |
| Forest | Trees, roots, foliage, river banks | Fern, log, boulder, ground |
| Flood station | Sluice, ladder, pipes, pump, technician | Planks, barrel |
| Sawmill | Timber stacks, machinery, roof, patrol NPCs | Logs, planks, barrel |
| Ridge/quarry | Cliff modules, rope anchors, quarry equipment | Boulder, rock textures |
| Gorge | Bridge deck, pulley, brake, counterweight | Planks, rock textures |
| Shelter | Rockfall debris, shelter interior, evidence props | Boulder, lantern |
| Intake | Modular masonry, channels, gates, pressure mechanism | Rock textures, lantern |
## Acquisition gates
Candidate sources Poly Haven and ambientCG; verify actual asset page and license before downloading. Record author, license, attribution, source URL, modifications, local path, size, hash, triangle count, texture dimensions, LODs, rig/clip names and test status. No paid assets without owner approval. Preserve protagonist rig and animation reserved for separate work. NPCs use independent instances. Do not copy protected game assets.
Performance: shared materials, instancing, sector ownership, texture compression evaluation, LODs and collision proxies; measure on target device before setting final budgets. Temporary geometry must remain labeled. No asset procurement or runtime changes in this documentation update.

## 060 • Strážkyňa prílivu

[owl.glb](public/assets/temple/owl.glb) is an original VELMORA relief. Its raised brows, feather fan, concentric borders, inset eyes and moon stone are built from profiles in [tools/owl.py](tools/owl.py). Regenerate from the project root using `blender -b --factory-startup --python-exit-code 1 --python tools/owl.py`. Blender 4.3.2 exported four material groups in a 336,008-byte uncompressed GLB. The [temple inventory](public/assets/temple/manifest.json) records the source and SHA-256. It reuses the existing stone and patina maps. No new external textures are needed.

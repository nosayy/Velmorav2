# Asset catalog — inventory and procurement
2026-12-27. See ASSET-AUDIT.md and public/assets/manifest.json for exact local paths, source URLs, recorded hashes and sizes. 48 declared files exist and match recorded byte lengths (35,364,965 bytes); binary hashes, visual integrity and independent upstream licensing remain unverified.
## Existing inventory
| Asset | Source recorded | Status |
|---|---|---|
| forest_ground_04, mossy_rock, rock_wall_04, weathered_brown_planks | Poly Haven | Four PBR sets, 16 JPG files; license metadata incomplete |
| mountain_sky_1k | Poly Haven kloofendal sky | HDRI present; license metadata incomplete |
| boulder_01, Lantern_01, Barrel_01, fern_02, dead_tree_trunk | Poly Haven | Five glTF kits, manifest declares CC0 |
| Mara and Adam | Rocketbox converted GLB | Present; local MIT notice, conversion provenance review pending |
| Shared female/male clips and two crouch idle GLBs | Rocketbox derivatives | Present; independent distribution terms review pending |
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

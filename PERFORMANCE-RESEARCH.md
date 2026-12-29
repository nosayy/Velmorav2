> **HISTORICKÝ ZÁZNAM — NIE JE AKTUÁLNY PLÁN HRY.** Tento dokument opisuje starý stav VELMORY a predchádzajúcu expedičnú kampaň. Aktuálny smer od 29. 12. 2026 je výhradne katakombový: zachovať katakomby, Maru, Adama a existujúce katakombové mechaniky. Staré odporúčania o lese, tábore, rieke, píle, lome, tiesňave, kapitolách a starej kampani sa už nevykonávajú. Historické výsledky testov platia iba pre uvedené staršie commity.

# Mobile rendering research

## Sources
- Unity: https://unity.com/how-to/best-practices-for-profiling-game-performance
- Unity and Arm: https://unity.com/blog/games/tackling-profiling-for-mobile-games-with-unity-and-arm
- Arm: https://developer.arm.com/tools-and-software/frame-advisor

## Baseline (user device, Extreme, forest river)
30 FPS estimate, 33.45 ms, 258 calls, 692754 triangles, 104 MB JS heap, no failed assets. Single sample, not a benchmark.

## Implementation order
1. Measure CPU simulation, render submission, frame intervals and scene mesh complexity. GPU timing requires supported asynchronous timer queries; never equate CPU time with GPU time.
2. Compare identical camera and route on device before/after changes. Record quality, effective resolution, median and tail frame times, sustained performance.
3. Prioritize costly meshes, use authored LODs, spatial batching, texture compression and normal maps. Preserve silhouette and nearby visual quality.
4. Investigate shadows, transparent overdraw and shader cost separately. Avoid synchronous GPU readback.
5. Validate visuals, traversal and co-op after changes.

Scene mesh ranking is an estimate of visible scene graph geometry, not actual frustum-filtered GPU draw counts. No FPS improvement verified yet.

## 038 and 042 controlled camp comparison · 2026-12-27
Chromium 131 SwiftShader Low, 600 × 320 CSS, drawing buffer 450 × 240, 0.75 pixel ratio, same Mara spawn, opening skipped, 30 simulation steps at 60 Hz and one rendered frame at 0.5 s. Camera (0.52, 2.41, 10.32), FOV 54. Local copies of the pinned dependencies. No failed assets. Values are renderer counters, not device benchmarks.

| Build | Draw calls | Triangles | Geometries | Textures |
| --- | ---: | ---: | ---: | ---: |
| 038 | 385 | 534936 | 104 | 48 |
| 042 | 321 | 537472 | 98 | 46 |

Bridge parts share instanced draws. Practical lights reuse three slots on Low or four on other startup profiles. The sky and reflections share the PMREM atlas. Static LOD distances refresh after 0.4 m of displacement. Paused instruments stop scene updates. The diagnostic estimates unique RGBA sources and mesh buffers separately from JS heap. It excludes driver overhead, framebuffer and shadow costs, runtime shader memory and internal allocations. The estimate cannot establish physical VRAM usage. Compare full Extreme runs on POCO using identical paths before drawing any FPS conclusion.


## GPT-6.3 handoff and scope
Use `GPT-6.3-IMPLEMENTATION-HANDOFF.md` and `PROJECT_STATUS.md` as the entry point. This file is a domain-specific reference; open it only when the current implementation task needs it. The master plan owns cross-domain direction, while this file preserves the detail for its own domain. Do not treat this document as proof that its proposed system is integrated or verified. Inspect current source/assets/tests, preserve working behaviour, implement the smallest relevant increment, and record only real test evidence. Do not reread unrelated plans or repeat completed research.

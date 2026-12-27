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

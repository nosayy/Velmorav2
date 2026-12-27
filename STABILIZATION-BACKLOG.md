# Stabilization backlog — 2026-12-27
Derived from AUDIT-2026-12-27.md and AUDIT-INTEGRATION.md. Proposed priorities, not resolved defects. Preserve current build and reserved protagonist work.
| ID | Priority | Scope | Acceptance |
|---|---|---|---|
| S01 | P0 | Jolt traversal trajectory and landing clearance | Obstructed mantle rejects safely; ten repeats, low passage and normal jump unchanged |
| S02 | P0 | Input intent cancellation across menu/blur/touch cancel | No queued jump/interact on resume; manual stealth preserved |
| S03 | P0 | Save recovery and checkpoint validity | Preserve corrupt data backup; failed writes retry; valid old saves restore; no checkpoint through floor |
| S04 | P0 before expansion | Shared map bounds and stable IDs | Existing bounds unchanged for legacy map; new bounds validated by network/save/map |
| S05 | P0 before new NPCs | Independent physics bodies and host authority | No shared capsule or ID alias; reject invalid actions, duplicate rewards |
| S06 | P1 | Camera volume clearance | Corners, thin walls and cinematic transitions do not clip |
| S07 | P1 | PeerJS stale callbacks and snapshot validation | Replaced connection cannot mutate active session; bounded UTF-8 payloads |
| S08 | P1 | Resource ownership and cache lifecycle | Repeated sector visits do not grow retained resources; retry failed assets |
| S09 | P1 | Branch-aware map, checkpoints and quests | Alternate routes restore correctly, no hardcoded linear prefix |
| S10 | P2 | Audio localization, weather, controller reconnect | Accessible cues, indoor rain exclusion, no stale input |
## Sequence
Baseline runtime and remaining source review first; S01–S03 stabilization before expansion; S04/S09 with implementation block 01–02; S05/S06 with block 03; S07 with block 02 and 13; S08 before large map art; S10 with blocks 05 and 12. Do not bypass Gate 0 or count this document as a fix. Unit baseline 42/42 verified in BASELINE-VERIFICATION.md; fresh browser, device, WebRTC and independent asset license checks remain open.

## S02 verification
Keyboard f8a3a8d, touch 79f396e, gamepad 733251b, router 65c0010, tests c35bceb. GitHub Actions run 52126909279, job 161184468414: syntax passed, 42 original checks and eight new input checks passed. Pages run 52126907697 succeeded. Automated acceptance passed; real touch/gamepad and browser play remain unverified. Next S03 save/checkpoint stabilization.

## S03 verification (partial)
Commits 768b744, fa95fec, 0d2d6be, 1576e02 and 2917013. Regression run 52127915894, job 161187691681: all 56 checks passed including six new save/checkpoint checks. Malformed JSON preserved and backed up before replacement; failed checkpoint writes roll back and retry after two seconds; height tolerance defaults to two metres. Automatic recovery, structurally invalid save backup, real map traversal and real co-op remain open. Pages deployment was in progress at verification. S03 not fully accepted.

## S01 · 044
Static-world capsule casts and landing probes integrated with both gameplay paths. See TESTING.md for successful browser fixture coverage. Keep physical-device validation, dynamic bodies and animation alignment open.

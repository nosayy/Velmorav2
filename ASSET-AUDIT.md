> **HISTORICKÝ ZÁZNAM — NIE JE AKTUÁLNY PLÁN HRY.** Tento dokument opisuje starý stav VELMORY a predchádzajúcu expedičnú kampaň. Aktuálny smer od 29. 12. 2026 je výhradne katakombový: zachovať katakomby, Maru, Adama a existujúce katakombové mechaniky. Staré odporúčania o lese, tábore, rieke, píle, lome, tiesňave, kapitolách a starej kampani sa už nevykonávajú. Historické výsledky testov platia iba pre uvedené staršie commity.

# Asset inventory audit — 2026-12-27
Compared public/assets/manifest.json against complete Git tree: 48 declared binary/model/texture entries, 35364965 bytes, 0 missing or size-mismatched entries. This verifies paths and recorded byte lengths only, not binary MD5 or visual integrity.
Manifest includes four PBR texture sets, one HDRI, five Poly Haven models and six Rocketbox avatar/animation GLBs. Poly Haven model entries declare CC0; texture/HDRI source URLs recorded but explicit per-entry license and author fields missing. Rocketbox MIT notice and credits exist locally; verify conversion and motion distribution terms independently before release. Credits references LICENSE in same directory, not present in inspected tree. Record source authors, modifications and geometry/texture budgets; update stale ASSET-CATALOG.md. Do not treat manifest assertions as independent license verification.
No new assets or gameplay changes. Real browser baseline remains unavailable in this session; Android and actual WebRTC testing outstanding. Gate 0 not closed.

## Follow-up verification — 2026-12-28 (Build 054+++++)
Node `crypto` MD5 + byte-length verification against `public/assets/manifest.json` passed **48/48 entries (`35,364,965` bytes, `0` missing, `0` mismatched)**. Three non-manifest files are present (`manifest.json` + two prompt `.txt` files under `public/assets/aistudio/`). Independent upstream license/author verification, the missing local `LICENSE` file referenced by `public/assets/models/characters/CREDITS.md`, Rocketbox conversion provenance, and visual inspection in a real browser remain open before public release.

## Creator provenance statement — 2026-12-28

The project owner reports that the project's visual/gameplay assets and supporting content were created by the owner with ChatGPT (Astra 6.3), and considers those generated outputs the owner's work. Per the OpenAI Terms of Use effective 2026-01-01, as between the user and OpenAI and to the extent permitted by applicable law, the user owns Output and OpenAI assigns any rights it may have in that Output to the user. This does not make third-party material or Third-Party Output user-owned, guarantee uniqueness, or independently establish that an input/source asset was cleared.

**Reconciliation still required:** the checked-in `public/assets/manifest.json`, `ASSET-CATALOG.md` and `public/assets/models/characters/CREDITS.md` currently identify specific files as sourced from Poly Haven, Microsoft Rocketbox and Hugging Face mirrors. Do not silently relabel those entries as original ChatGPT-generated work. Confirm whether those source assets remain in the shipped build or were replaced by original generated assets; if they remain, preserve their applicable source/license/attribution records. The project owner's statement is recorded as provenance context, not as an independent legal audit.

## Android owner observation — 2026-12-28

The project owner reports that the current build runs smoothly on their Android device with occasional minor stutters. This is a useful real-device qualitative observation, not a measured frame-time/FPS or thermal benchmark. Future catacomb changes must be profiled for frame-time spikes and loading stutter on the same device; do not describe sustained 60 FPS as independently verified until measurements are captured.

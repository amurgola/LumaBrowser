# LabSettings

`extensions/roleplay-mode/ui/lab/LabSettings.js`

The Roleplay Lab's pipeline settings for the next run: the production image profile, its dimension matrix with the user's overrides, the run switches, relighting and the emotion variant, read from the seeded scenario and turned into the options `rpLab.run` and `rpLab.regenerateFrom` take. No DOM.

## Members

- `FALLBACK_PROFILES` (fast, balanced, quality; match the core's image profiles), `PROFILE_IDS`, `RES_TYPES` (portrait, scene, composite shown as Figure, reaction, reactionFull), `SWITCHES` (autoImage, sceneBackground, autoAvatarArt, artAudit, integratedCompare), `HARMONIZE_MODES`.
- `useScenario(scenario, imageProfiles)`: takes the backend's profiles when given, then the scenario's saved profile (else Balanced), dimensions, switches and relighting (`harmonizeMode`, or the legacy `harmonize` boolean). `mergeScenario(scenario)`: a run result's scenario merged in.
- `selectedProfile()`, `profile(id)`, `harmonizes()` (forced on or off, or the profile's).
- `chooseProfile(id)`: resets the dimensions to the profile's, and the relight strength while relighting is automatic. `chooseHarmonizeMode(mode)`, `setHarmonizeStrength(value)` (0 to 1).
- `defaultDimensions(type)`, `dimension(type, 'width' | 'height')`, `setDimension(type, dimension, raw)`: rounded; below 64 or not a number falls back to the default.
- `runOptions()`: `{ emotion, imageProfile, resolutions, autoImage, sceneBackground, autoAvatarArt, artAudit, integratedCompare, harmonizeMode, harmonize, harmonizeStrength }`.

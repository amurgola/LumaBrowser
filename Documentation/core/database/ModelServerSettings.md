# ModelServerSettings

`core/database/ModelServerSettings.js`

Base of a model server's settings, over [KeyedSettings](KeyedSettings.md): `isEnabled()`, `setEnabled(value)`,
`getModelsDirConfig()` -> `{ configured, effectivePath, defaultPath, isUsingDefault }` and `setModelsDir(dir)` (empty
goes back to the default). A subclass declares `KEYS` with at least `enabled` and `modelsDir`.
[LlmServerSettings](../llm-server/service/LlmServerSettings.md) and
[ImageServerSettings](../image-server/service/ImageServerSettings.md) extend it.

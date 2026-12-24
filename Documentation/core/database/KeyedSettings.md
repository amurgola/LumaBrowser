# KeyedSettings

`core/database/KeyedSettings.js`

Base for settings groups spread over several plain settings keys.

## Methods

- `new KeyedSettings(settingsDb)`; subclasses read `this._db`.
- `_setOrDelete(key, value)` deletes the key for `null`, else stores the value,
  so a cleared setting reads exactly like a fresh install.

Subclasses: [LlmServerSettings](../llm-server/service/LlmServerSettings.md), [LlmUiState](../llm-server/service/LlmUiState.md),
[LlmDefaults](../llm-server/service/LlmDefaults.md), [NvidiaSmiPathSettings](../llm-server/service/NvidiaSmiPathSettings.md).

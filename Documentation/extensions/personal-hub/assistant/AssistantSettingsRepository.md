# AssistantSettingsRepository

`extensions/personal-hub/assistant/AssistantSettingsRepository.js`

The user's assistant settings in the extension's key/value store (assistant.settings): read as AssistantSettings over the product defaults (a missing or broken value reads as the defaults), and saved whole.

## Construction

`constructor(db)`: db is the extension's DatabaseService (get/set).

## Methods

- `load()`
- `save(settings)`: settings: AssistantSettings or a plain object of its fields; returns what was stored.

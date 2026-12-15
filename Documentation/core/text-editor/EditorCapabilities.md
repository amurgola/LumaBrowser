# EditorCapabilities

`core/text-editor/EditorCapabilities.js`

Whether the editor's AI help is on and which model it writes with: the user's choice from Setup, kept in the settings database under `core.textEditor.ai`. With the help off, or with no model set up, an editor is a plain text box with its history. Extends [SettingsValueStore](../database/SettingsValueStore.md).

## Methods

- `constructor(db, listModels)`: `listModels()` answers `{ models, defaultRef }` ([EditorModels](EditorModels.md)`.list`).
- `choice()`: the stored `{ enabled, model }`. The default is enabled with `model: ''`, which follows the app's default chat model.
- `choose(changes)`: changes any of `enabled` (boolean) and `model` (string, trimmed), stores and returns the new choice.
- `current(toolNames = [])` -> `{ ai, reason, model, tools }`. `ai` is false with `reason` `off` (the help is turned off) or `no-model` (nothing to ask). `model` is the chosen model while it is still listed, else the app's default; `tools` is the given names when the help is on, else empty.

# WritingHelpSetting

`core/llm-server/ui/js/setup/WritingHelpSetting.js`

The app's "Writing help" choice as the setup surfaces read and save it: whether the app's text boxes offer AI help (suggestions, rewrites) and which model writes it. It goes through an [EditorClient](../editor/EditorClient.md), the page's shared one when none is given. [WritingHelpRows](../setup-ui/defaults/WritingHelpRows.md) and [WritingHelpChoice](../wizard/WritingHelpChoice.md) use it.

## Methods

- `constructor(client = null)`: an `EditorClient`.
- `read()` -> `{ enabled, model, waitsForModel }`, or `null` when the editor service cannot be reached (the local API is off). `model` is `''` when the help follows the chat's default model. `waitsForModel` is true when the help is on but no chat model is set up yet.
- `save(changes)`: `changes` is any of `{ enabled, model }`. Returns the choice after the save, or `null` when it could not be saved.
- `models()` -> `[{ ref, label }]`: the models the help can write with. Empty when none is set up or the list failed.
- `WritingHelpSetting.fromCapabilities(capabilities)`: shapes the `choice` of the editor capabilities into the object `read` returns; `null` when there is no `choice`.

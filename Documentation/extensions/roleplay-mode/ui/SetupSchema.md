# SetupSchema

`extensions/roleplay-mode/ui/SetupSchema.js`

The roleplay setup and edit forms as schemas for the shared form engine (`window.LumaChatExt.openSchemaInline` and `openSchemaModal`): premise, who you are, tone and length up front; models, art, characters, scenes and options under More. Also the one-character form the art studio opens from a roster face. The assists come from [DraftAssist](DraftAssist.md); the Diagnostics button runs [PipelineTest](PipelineTest.md).

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `SetupSchema.setup(imageModels, languageModels)`, `SetupSchema.edit(imageModels, languageModels)`, `SetupSchema.character(name)`.
- `THINKING_OPTIONS`, `LENGTH_OPTIONS`, `SETUP_ART_FALLBACK` (the `charart` field settings).

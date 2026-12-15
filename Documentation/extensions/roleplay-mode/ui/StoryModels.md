# StoryModels

`extensions/roleplay-mode/ui/StoryModels.js`

The models a roleplay can be set up with: installed language models and image models as select options, and applying the story's language-model pick the way the composer's model picker does (a local pick re-points the server defaults; a provider pick needs no change, the server pins the ref per turn).

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `StoryModels.languageModels(api)`: `{ options, locals }`; `StoryModels.sideModelOptions(languageModels)`.
- `StoryModels.imageModels(api)`: generation and edit models (video excluded), with their grouping.
- `StoryModels.applyChoice(api, data, locals)`, `StoryModels.assistModel(api, rootModel)`.
- `CONTEXT_OPTIONS`.

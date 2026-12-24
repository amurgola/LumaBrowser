# EditorService

`core/text-editor/EditorService.js`

The app side of every text editor: the editor tools ([SuggestionTool](suggestion/SuggestionTool.md), [RewriteTool](rewrite/RewriteTool.md), [AssistTool](assist/AssistTool.md), [ComposeTool](compose/ComposeTool.md)) in an [EditorTools](EditorTools.md), what the registered features add to each call, the @mentions those features offer, the model list, and whether the AI help is on. The REST routes ([EditorApiRoutes](web/EditorApiRoutes.md)) and [TextEditorSurface](../shell/extensions/TextEditorSurface.md) call it. [GatewayServices](../../app/services/GatewayServices.md) builds it.

## Methods

- `constructor({ chat, capabilities, features, listModels })`: `chat` is `{ complete(options) }` ([EditorChat](EditorChat.md)), `capabilities` an [EditorCapabilities](EditorCapabilities.md), `features` the [EditorFeatureRegistry](EditorFeatureRegistry.md) (default the shared one), `listModels` defaults to [EditorModels](EditorModels.md)`.list`. The compose tool's lookups come from the registry.
- `capabilities()` -> `{ ai, reason, model, tools, mentions, sidePromptsKept, choice }`: what an editor may offer right now; `mentions` is whether any feature offers them, and `choice` is the stored choice, `{ enabled, model }`, which the Setup switch shows.
- `chooseAi(changes)`: stores the user's choice (`enabled`, `model`) and returns the capabilities after it.
- `models()` -> `{ models, defaultRef }`.
- `runTool(name, rawContext, args)`: throws "The editor's AI help is turned off. Turn it on in Setup." or "No model is set up for the editor yet. Open Setup to pick one." when the help is not available, else runs the tool. A context without a model gets the model chosen in Setup, then the features enrich it.
- `searchMentions(query, rawContext)` and `mentionContext(item, rawContext)`: the registry's answers for the context passed through [EditorContext](EditorContext.md)`.from`.

## Selection actions (2026-12-23)

- `selectionActions(rawContext)` -> `{ actions: [{ id, label, working }] }`: what the registered features add to this editor's selection menu ([EditorFeatureRegistry](EditorFeatureRegistry.md)`.selectionActions`). The instruction stays on the app side; the rewrite tool is built with `findAction` and runs an action by its id.

## Side prompts (2026-12-23)

`capabilities().sidePromptsKept` says whether a conversation answered by the writing model keeps its prompt cache through an editor's request to the same model (`keepsSidePrompts(modelRef)`, by default [EditorModels](EditorModels.md)`.keepsSidePrompts`, which asks the chat router). An editor beside a conversation holds its suggestions back only when it is false ([ConversationPromptCache](../llm-server/ui/js/chat/ConversationPromptCache.md)).

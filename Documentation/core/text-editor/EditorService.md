# EditorService

`core/text-editor/EditorService.js`

The app side of every text editor: the editor tools ([SuggestionTool](suggestion/SuggestionTool.md), [RewriteTool](rewrite/RewriteTool.md), [AssistTool](assist/AssistTool.md), [ComposeTool](compose/ComposeTool.md)) in an [EditorTools](EditorTools.md), what the registered features add to each call, the @mentions those features offer, the model list, and whether the AI help is on. The REST routes ([EditorApiRoutes](web/EditorApiRoutes.md)) and [TextEditorSurface](../shell/extensions/TextEditorSurface.md) call it. [GatewayServices](../../app/services/GatewayServices.md) builds it.

## Methods

- `constructor({ chat, capabilities, features, listModels })`: `chat` is `{ complete(options) }` ([EditorChat](EditorChat.md)), `capabilities` an [EditorCapabilities](EditorCapabilities.md), `features` the [EditorFeatureRegistry](EditorFeatureRegistry.md) (default the shared one), `listModels` defaults to [EditorModels](EditorModels.md)`.list`. The compose tool's lookups come from the registry.
- `capabilities()` -> `{ ai, reason, model, tools, mentions, choice }`: what an editor may offer right now; `mentions` is whether any feature offers them, and `choice` is the stored choice, `{ enabled, model }`, which the Setup switch shows.
- `chooseAi(changes)`: stores the user's choice (`enabled`, `model`) and returns the capabilities after it.
- `models()` -> `{ models, defaultRef }`.
- `runTool(name, rawContext, args)`: throws "The editor's AI help is turned off. Turn it on in Setup." or "No model is set up for the editor yet. Open Setup to pick one." when the help is not available, else runs the tool. A context without a model gets the model chosen in Setup, then the features enrich it.
- `searchMentions(query, rawContext)` and `mentionContext(item, rawContext)`: the registry's answers for the context passed through [EditorContext](EditorContext.md)`.from`.

# ConversationPromptCache

`core/llm-server/ui/js/chat/ConversationPromptCache.js`

Says whether a model's server is holding the prompt cache of the conversation on screen, and whether a text suggestion sent to the same model would cost it. A server that keeps one prompt makes the next reply read the whole conversation again; Basalt, and a llama-server with its host prompt cache on, keep the conversation's prompt through the side request. [ComposerEditorFeature](composer/ComposerEditorFeature.md), [CodeSuggestions](../code/CodeSuggestions.md) and `ChatMode.keepsPromptCacheOn` ([ChatMode](ChatMode.md)) use it.

## Methods

- `ConversationPromptCache.livesOn(state, modelRef)` -> boolean. `state` is the [ChatState](ChatState.md). True when `modelRef` is the conversation's model (its own, else the default), the conversation has turns, and that model is local (a model not found in the list counts as local).
- `ConversationPromptCache.lostTo(editor, holdsConversationOn)` -> boolean: true when a suggestion from `editor` (a [TextEditor](../editor/TextEditor.md)) would cost a conversation its cache. That is when the app's writing model (`editor.capabilities().model`) holds a conversation (`holdsConversationOn(modelRef)`) and the capabilities do not say `sidePromptsKept`. Whenever the rule applies it also calls `editor.refreshCapabilities()`: what the editor knows may be from before the server started (nothing is kept then), and the next pause decides on the fresh answer.

## How the page learns which server is running

The launch plan says it: `sidePromptsKept` is true in a Basalt plan ([BasaltLaunchPlanner](../../../../../extensions/basalt-runtime/BasaltLaunchPlanner.md)) and, for llama.cpp, when the host prompt cache is on ([PlanSummary](../../../server/launch/PlanSummary.md)). [ModelCapabilities](../../../chat/router/ModelCapabilities.md)`.keepsSidePrompts` reads the live plan of the server running the model, and [EditorService](../../../../text-editor/EditorService.md)`.capabilities` passes it to every editor for the writing model. With no server running the model the answer is no, so a suggestion never comes before the first reply of a conversation whose model is still unloaded; once it is up, the answer changes within the 15 s the page's [EditorClient](../editor/EditorClient.md) keeps an answer.

## Measured (2026-12-23)

The rule assumes one server keeps one prompt. Measured with `node tmp/text-editor-probe/cache-cost.js <base> <paragraphs>` (a conversation that continues turn by turn, a suggestion request in between):

| Server | Conversation | Next turn, cache warm | Next turn after a suggestion | Cold read |
| --- | --- | --- | --- | --- |
| Basalt, Qwen3.8-27B (port 8080) | 46,000 tokens | 85 ms | 220 ms (46,155 of 46,179 tokens still cached) | 3,900 ms |
| llama.cpp b13368, one slot, default cache RAM (the router model, port 8180) | 2,200 tokens | 90 ms | 110 ms (2,218 of 2,243 cached) | 2,200 ms |

Both kept the conversation's prompt through a side request, so there the hold cost the composer its suggestions for a saving of about 130 ms on the next reply. The hold was lifted for those servers the same day (the user's decision); it stays for a llama.cpp launch whose plan turns the host prompt cache off (`--cache-ram 0`, which [PromptCacheRam](../../../server/launch/PromptCacheRam.md) does under a RAM pin or hotswap, or by the user's setting) or whose build does not accept the flag. That case was not measured.

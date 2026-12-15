# ConversationPromptCache

`core/llm-server/ui/js/chat/ConversationPromptCache.js`

Says whether a model's server is holding the prompt cache of the conversation on screen. One server keeps one prompt, so a side request to the same model (a text suggestion) would make the next reply read the whole conversation again. [ComposerEditorFeature](composer/ComposerEditorFeature.md) and `ChatMode.keepsPromptCacheOn` ([ChatMode](ChatMode.md)) use it.

## Methods

- `ConversationPromptCache.livesOn(state, modelRef)` -> boolean. `state` is the [ChatState](ChatState.md). True when `modelRef` is the conversation's model (its own, else the default), the conversation has turns, and that model is local (a model not found in the list counts as local).

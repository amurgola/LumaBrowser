# ComposerEditorFeature

`core/llm-server/ui/js/chat/composer/ComposerEditorFeature.js`

What the chat adds to the text editor on its composer ([ComposerEditor](ComposerEditor.md)): the conversation on screen as context for the editor's tools, and the moments nothing is suggested at the cursor. An [EditorFeature](../../editor/EditorFeature.md) with `ID` `chat.composer`.

## Methods

- `constructor(ctx)`: the [ChatContext](../ChatContext.md).
- `contexts()`: the newest 6 turns of the conversation on screen, oldest first, each cut to its first 1200 characters, labelled "Earlier message from the writer" or "Earlier reply from the assistant". Other roles and empty turns are left out.
- `holdsCursor()`: true while the composer's command menu is open, a reply is being written, or a suggestion would cost the conversation its prompt cache.
- `costsPromptCache()`: [ConversationPromptCache](../ConversationPromptCache.md)`.lostTo`: true when the editor's writing model is the conversation's local model, the conversation has turns, and that model's server keeps one prompt only. On Basalt, and on llama.cpp with its host prompt cache on, the conversation keeps its cache through a suggestion and nothing is held (2026-12-23).

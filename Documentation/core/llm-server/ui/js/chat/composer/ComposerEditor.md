# ComposerEditor

`core/llm-server/ui/js/chat/composer/ComposerEditor.js`

The app's [TextEditor](../../editor/TextEditor.md) on the chat's own boxes, where they already are: the composer's textarea, and the box a turn shows while its text is edited ([EditBox](../turns/EditBox.md)). Each gets a suggestion at the cursor once the writer pauses and actions on a selection, with the conversation on screen as context. The chat keeps its own keys and menus; the editor only adds to them, and adds nothing where the app's writing help is off or cannot be reached. A `ChatMode` component (`composerEditor`) over [WritingHelp](../../editor/WritingHelp.md), which decides when a box gets an editor at all; [ComposerView](ComposerView.md) calls `attach` after its own listeners, and the turn editors when their box opens.

## Methods

- `constructor(ctx, { client } = {})`: `ctx` is the [ChatContext](../ChatContext.md); with a `client` (an [EditorClient](../../editor/EditorClient.md)) it has its own WritingHelp, otherwise the page's shared one.
- `attach(textarea, { label, prompt } = {})`: gives the box the editor through `WritingHelp.attach`, with a [ComposerEditorFeature](ComposerEditorFeature.md) (the conversation as context, and the moments nothing is suggested). The context's initiator is `{ kind: 'chat', id: <open conversation>, label }`. Left out, `label` and `prompt` are the composer's (`INITIATOR`, `PROMPT`: the text is a message the writer types to an AI assistant, to be continued in the writer's voice); a turn's edit box passes its own.
- `editorOf(textarea)`: the editor on that box, or `null`.
- `detachAll()`: destroys every editor of the WritingHelp it uses and leaves the boxes as they were.

## Status listener (2026-12-24)

`attach(textarea, { label, prompt, onStatus })`: `onStatus` goes on to [WritingHelp](../../editor/WritingHelp.md). The
IDE plugins' chat page builds a ComposerEditor over its own view of a chat
([PageChatContext](../../../../../../ide/webview/ui/PageChatContext.md)) and an EditorClient that reaches the service
through the IDE host, so its prompt box gets the same editor as this composer.

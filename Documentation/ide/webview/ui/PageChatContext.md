# PageChatContext

`ide/webview/ui/PageChatContext.js`

The IDE page as the chat's composer editor sees a chat (the `ChatContext` of
[ComposerEditor](../../../core/llm-server/ui/js/chat/composer/ComposerEditor.md)): the conversation on screen, the
model that answers it and the moments the composer is not the writer's. With it the prompt box here gets the same
writing help, under the same rules, as the composer in LumaBrowser.

## Members

- `state` and `commands` both return the view itself.
- `activeId` (the conversation id), `messages` ([Transcript](Transcript.md)`.messages`), `modelRef` and `defaultRef`
  (the session's model), `models` ([ModelMenu](ModelMenu.md)`.listed`).
- `busy()`: a turn is running. `isOpen()`: the approval bar or the model menu is open.

# AssistantTurnEditor

`core/llm-server/ui/js/chat/turns/AssistantTurnEditor.js`

Inline editing of the newest reply: the turn's [EditBox](EditBox.md) opens and
the body, action row and chips hide behind it, the field holding the raw markdown. Save persists through
`api.conv.updateMessage(id, { content, conversationId })`, patches the message
so the next turn continues from the edit, re-renders and calls the mode's
`onMessageEdited`; a failure keeps the editor with the reason. Ctrl/Cmd+Enter
saves, Escape cancels.

## Methods

- `edit(message, turnEl)`: opens the box on the turn drawn on `turnEl` (not while busy or already open).
- `handlers(message, turn)`: `editInput`, `editKey`, `editCancel`, `editSave` for the box's markup.
- `AssistantTurnEditor.closed()`: the box's closed variables (hint, Save label), the turn's first state.

## Text editor (2026-12-23)

`edit` attaches the chat's text editor to the box (`ctx.composerEditor.attach`) under `EDITOR_LABEL` ("Edited assistant reply") with `EDITOR_PROMPT`: the text is a reply an AI assistant gave, to be continued in the reply's own voice, never answered.

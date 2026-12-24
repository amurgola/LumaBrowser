# EditBox

`core/llm-server/ui/js/chat/turns/EditBox.js`

The inline edit box a turn shows while its text is edited: a reply
([AssistantTurnEditor](AssistantTurnEditor.md)) or a prompt to resend
([UserTurnEditor](UserTurnEditor.md)). It is part of the turn's markup and hidden
until opened; while `editing` the turn hides what the box stands in for (the body or
bubble, the action row, the reply chips).

## Methods

- `EditBox.markup(cls?)`: `.cm-edit-box` with the `.cm-edit-ta` field, the hint (`bad`
  after a failure) and Cancel and Save buttons (disabled while busy). The handlers
  `editInput`, `editKey`, `editCancel`, `editSave` come from the editor.
- `EditBox.closed(hint, saveLabel)`: the closed box's variables.
- `EditBox.open(turn, text, sizes)`: shows the text, sized to it, focused with the caret
  at its end, scrolled into view.
- `EditBox.text(turn)`: the text as the user sees it in the field.
- `EditBox.close(turn, hint, saveLabel)`.
- `EditBox.grow(textarea, { min, max })`.

## Text editor (2026-12-23)

- `EditBox.field(turn)`: the box's textarea. The turn editors hand it to the chat's [ComposerEditor](../composer/ComposerEditor.md) when the box opens, so an edited message or reply gets suggestions and selection actions like the composer. The box's own keys (Escape, Enter) come first.

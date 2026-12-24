# UserTurnEditor

`core/llm-server/ui/js/chat/turns/UserTurnEditor.js`

Edit and resend a prompt: the turn's [EditBox](EditBox.md) opens and the user
bubble (and its action row) hide behind it, the field holding only what was typed; attached files stay attached. Send calls
[TurnSender](../stream/TurnSender.md)`.resend`, which branches the conversation
from that prompt with a fresh reply; the original prompt and everything after it
stay reachable through the prompt's pager. Enter sends, Shift+Enter is a new
line, Escape cancels. An empty prompt is refused; an unchanged one still
resends.

## Methods

- `edit(message, turnEl)`: ignored while streaming or when already editing.
- `handlers(message, turn)`: `editInput`, `editKey`, `editCancel`, `editSave`.
- `UserTurnEditor.closed()`: the box's closed variables (hint, Send label).

## Globals

None.

## Text editor (2026-12-23)

`edit` attaches the chat's text editor to the box (`ctx.composerEditor.attach`) under the label `EDITOR_LABEL` ("Edited chat message"), with the composer's prompt: the text is continued like a new message.

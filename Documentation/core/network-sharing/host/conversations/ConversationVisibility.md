# ConversationVisibility

`core/network-sharing/host/conversations/ConversationVisibility.js`

Which of the host's own conversations a device with `shareConversations` sees and may continue. Shared by
[RemoteConversations](RemoteConversations.md), [HostTurnRecord](HostTurnRecord.md) and the change stream.

## Rules

- Hidden conversations (scheduled task and trigger run transcripts) are never listed, read, changed or answered.
- Background conversations (terminal sessions, tests) are listed only when the list asks (`includeBackground`), as
  in the desktop sidebar.
- A reply from a device is allowed only in `chat` and `agent-chat` conversations (`CONTINUABLE_MODES`). Code, Game,
  Roleplay and other modes run tools on this computer that a sharing user does not get, so the device can read them
  but is told to continue on the host (`CONTINUE_ON_HOST`).

## Methods

- `isVisible(conversation)`, `canContinue(conversation)`, `isContinuableMode(mode)`.
- `listOptions(opts)`: the device's list options with `includeHidden` always false.
- `conversationOfMessage(store, messageId)`: the visible conversation a message belongs to, or null.

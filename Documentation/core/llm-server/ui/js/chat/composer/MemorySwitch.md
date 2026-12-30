# MemorySwitch

`core/llm-server/ui/js/chat/composer/MemorySwitch.js`

"Use memory in this chat": the [gear panel](GearPanel.md)'s switch, and the
"Memory" pill above the composer ([AttachmentStrip](AttachmentStrip.md)) that
shows it is on and whose x turns it off. Off for every new chat. While it is on,
[TurnFlags](../stream/TurnFlags.md) puts `memory: true` on every send and
regenerate, and the router gives the turn a
[MemoryGrant](../../../../../memory/MemoryGrant.md).

The switch lives in the conversation's meta (`data.memory`). The router writes
it on every turn that carries the flag; this class writes it when it is toggled
on an open conversation (a read-modify-write, since `meta.set` replaces the data
bag whole). A landing chat has no row yet: its first turn carries the flag and
the router keeps it. New chat resets it
([ChatState](../ChatState.md)`.resetChatOptions`), and
[ConversationView](../conversation/ConversationView.md) restores it when a
conversation is opened.

## Methods

- `available()`: whether the host has `api.memory`. The web client has not, so
  the row and the pill never show there.
- `on()`, `set(on)` (repaints the pill, persists onto the open conversation), `disable()`.
- `restore(conversationId)`: sets `state.memoryOn` from the conversation's meta;
  off when it cannot be read.
- `chip()`: the pill's chip row (`kind: 'memory'`).
- `MemorySwitch.NAME`, `LABEL`, `TITLE`.

## Globals

None.

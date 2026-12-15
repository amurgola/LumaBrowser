# AttachmentCard

`core/llm-server/ui/js/chat/turns/AttachmentCard.js`

A collapsed timeline card for one parsed attachment: a text file is a
`<details>` that highlights its body on first expand; binary and failed ones are
inert one-liners. The chat's user turns and the shared-conversation page
([ShareTurnView](../../../../../network-sharing/webapp/public/js/share/ShareTurnView.md))
draw the cards from `TEMPLATES` (`attachmentCard`, `attachmentCard:file`) as rows
of their view.

## Methods

- `AttachmentCard.row(attachment, index)`: the row a user turn draws; a file's body stays empty until opened.
- `AttachmentCard.handlers(drawNow)`: `fillAttachment`, which highlights a file's body on its first open and calls
  `drawNow()` so it shows at once (a user turn passes its `draw`, the share page its view's `flush`).
- `AttachmentCard.metaText(attachment)`: `failed: reason`, `size · not embedded`,
  `marked area: note` for a region marker (the share viewer shows those as
  cards; the chat's own turn view draws region chips instead), else the meta.

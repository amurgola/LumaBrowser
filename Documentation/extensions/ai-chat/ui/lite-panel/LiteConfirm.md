# LiteConfirm

`extensions/ai-chat/ui/lite-panel/LiteConfirm.js`

The side panel's delete confirmation: a ResonantView over the `#aiChatConfirmModal`
markup the renderer injects ([AiChatMarkup](../AiChatMarkup.md) `CHAT_MODALS_HTML`:
`open` gives the modal `active`, `message` is the text, Cancel and Delete call
`cancel` and `confirm`).

## Methods

- `new LiteConfirm({ modal })`: mounts the view on the modal, when there is one.
- `isOpen()`.
- `show(text, onOk)`: shows the text and opens the modal; Delete hides it, then runs
  `onOk` once. Without the modal it falls back to `window.confirm`, waiting for its
  answer (the shell's themed confirm returns a promise).
- `hide()`.

## Globals

Reads `window.confirm` (fallback only).

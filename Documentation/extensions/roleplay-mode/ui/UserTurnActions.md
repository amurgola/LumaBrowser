# UserTurnActions

`extensions/roleplay-mode/ui/UserTurnActions.js`

The Remove control under a user's own message in a roleplay, so a conversation can be trimmed anywhere and not only at the replies. A view on its own bar (`.rp-img-actions.rp-user-actions`), placed after the message bubble.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `UserTurnActions.on(turnEl, onRemove)`: adds the bar once per turn.

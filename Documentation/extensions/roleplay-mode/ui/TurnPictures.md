# TurnPictures

`extensions/roleplay-mode/ui/TurnPictures.js`

Pictures the page draws itself for a reply: painting the current moment on demand (the gear's Create image) and redrawing a reply's picture (its Image button). Progress shows on the reply through [TurnExtrasView](TurnExtrasView.md); the result is stored like the server's reaction pictures (`data.images` and the `lastShot` continuity anchor).

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `paint(ctx, onBusy)`: two passes on the latest reply (the base model paints the moment over the scene art, then the edit model redraws the people from their reference art, skipped when nobody has any); `onBusy` gets the button label.
- `redraw(ctx, message, turnEl)`: from the stored recipe, else from [ScenePrompts](ScenePrompts.md).
- `TurnPictures.turnOf(ctx, messageId)`: the turn element of a message.
- `PAINT_SIZE`.

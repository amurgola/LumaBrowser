# ScenePrompts

`extensions/roleplay-mode/ui/ScenePrompts.js`

What the page asks the image model for when it draws a picture itself: who is present now and each one's body or outfit reference, the reference list of a redrawn reply image, and the prompts of a redraw without a stored recipe and of a painted moment. The canonical present-cast and body-ref rules are in [shared](../shared.md) (equal to the server's); the inline bodies here are fallbacks for a failed load only.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `ScenePrompts.bodyRef(character, state)`, `present(data, content)`, `presentBodyRefs(data, content)`, `reactionRefs(data, content, excludeMessageId)`.
- `ScenePrompts.fallbackPrompt(data, content)`, `paintedPrompt(data, content)`, `refinePrompt(style)`.

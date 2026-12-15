# StoryEdits

`extensions/roleplay-mode/ui/StoryEdits.js`

The edits a user makes to a running roleplay from the page: the full settings dialog, one character's profile and art, a scene switch, Clear story state, and removing a turn. Each refuses while the core holds the conversation, and saves through [StoryStore](StoryStore.md) so the story timeline stays in step.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `StoryEdits.editSettings(ctx)`, `editCharacter(ctx, charId)`, `switchScene(ctx, scene)`, `clearStory(ctx)`.
- `StoryEdits.removeTurn(ctx, message, turnEl)`: true when the turn was removed.

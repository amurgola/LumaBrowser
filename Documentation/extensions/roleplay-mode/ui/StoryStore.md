# StoryStore

`extensions/roleplay-mode/ui/StoryStore.js`

Reads and saves the roleplay story (the conversation meta's data) from the chat page, keeping the story timeline in step: a page-side change is applied to the story as stored now, never to the older copy the page happens to hold.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `StoryStore.save(ctx, data, how, previous)`: saves, keeping the timeline in step (`how`: `head` commits the head into its point, `definitions` also carries character and scene definitions to every point, `reset` starts the timeline over, `assets` only stores).
- `StoryStore.stored(ctx)`, `StoryStore.change(ctx, how, apply)`.
- `StoryStore.held(ctx)`: true while the core holds the conversation (a reply or its reaction is running).
- `StoryStore.followThread(ctx)`: moves the head to the shown branch; null, or `{ castChanged }`.

# WakeConversations

`core/wake-word/WakeConversations.js`

The conversations a wake starts: each "Hey Luma" session gets its own background conversation in the `wake` chat mode
([WakeMode](WakeMode.md)), and its turns run beside whatever the chat tab is doing. No Electron.

## Methods

- `new WakeConversations({ getRouter, modeId?, log? })`. `getRouter()` returns the chat router or null; throws
  without it.
- `currentModelRef()` is the model selected in the LLM tab, or null.
- `send({ conversationId, text, send })` runs one spoken turn and resolves the router's result plus `conversationId`.
  A null id, or one whose conversation was deleted, starts a new conversation. Refusals are
  [OnDemandService](../on-demand/OnDemandService.md)`.ERRORS`: `notReady`, `empty`, `noModel`.
- `abort()` stops this session's turn only; returns `{ success: true }`.
- `WakeConversations.titleFor(content)`: `Hey Luma: ` and the request, clipped at 60 characters.
- Statics: `MODE_ID` (`wake`), `TITLE_PREFIX`, `TITLE_MAX`.

## Behaviour

A conversation is created with `background: true`, so the sidebar lists it only with the background conversations and
[BackgroundConversationCleanup](../llm-server/ipc/BackgroundConversationCleanup.md) clears it with them. A turn is an
agent turn with tools, `voice`, `noThink`, no choices and no AI title; its messages are the conversation's earlier
text without failed messages (`OnDemandService.transcriptOf`) and the new request.

## Why

- `nested`: the turn neither stops the chat tab's turn nor is stopped by its next one.
- `approvalOverride: 'never'`: nobody is looking at an approval card, so the spoken command is the approval. The
  mode's prompt tells the model to ask out loud before anything costly ([WakePrompt](WakePrompt.md)).

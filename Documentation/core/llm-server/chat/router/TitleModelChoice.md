# TitleModelChoice

`core/llm-server/chat/router/TitleModelChoice.js`

Picks the model that writes a conversation's title without loading, switching or waking anything.

## Methods

- `new TitleModelChoice({ llmServerService, helperRef })`. `helperRef()` returns the ready helper model's ref or null (production: `UnifiedChatRouter#helperModelRef`).
- `pick(conversation)` returns, in order:
  1. the resident helper model's ref while it is on and ready;
  2. the conversation's own `modelRef` when it is remote (a provider config or a sharing peer);
  3. the conversation's `modelRef` when it is local and the managed server is `ready`, not dirty, and loaded with that model (a profile ref is judged by its base model);
  4. otherwise null, and no title is asked for.

## Why

A title is one more short generation. It must never start a stopped server, switch the loaded model, or wake a slot just for housekeeping. The helper model comes first because a call on the main model with a different prompt also takes its slot and disturbs the conversation's prompt cache, which the helper model exists to avoid (see the helper model in `Documentation/features/local-models.md`). Without a helper, the conversation's model is normally still loaded, since the turn that earned the title just ran on it.

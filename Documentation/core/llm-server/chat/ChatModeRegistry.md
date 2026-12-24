# ChatModeRegistry

`core/llm-server/chat/ChatModeRegistry.js`

The registry of extension chat modes (roleplay, game, scheduled task, ...) that
the chat router consults per turn and the chat UI lists as conversation modes.
Extends [ContributionRegistry](../../shared/registry/ContributionRegistry.md).

## Methods

- `ChatModeRegistry.shared` is the process-wide instance.
- `register(descriptor, extensionId)`, `unregister(id)`,
  `unregisterByExtension(extensionId)`, `get(id)`, `has(id)` as in the base.
  `register` throws for the reserved id `chat`. `get` returns the full descriptor,
  functions included.
- `list()` returns IPC-safe descriptors: `{ id, label, description, icon,
  requirements, setupSchema, hasBuildTurn, agent, launcher, hidden, chatUiUrl }`.
  Functions and the owner id are stripped. `label` defaults to the id;
  `launcher` is `'sidebar'` only when set so, otherwise `'landing'`; `agent` and
  `hidden` are true only for a literal `true`.
- `onChange(listener)` runs `listener()` after every register (a replacing one
  too) and every unregister that removed something; returns the unsubscribe. A
  throwing listener is swallowed. [LlmServerBroadcast](../ipc/LlmServerBroadcast.md)
  `relayModes` turns it into the `modes-changed` server event.
- `notifyConversationDeleted(meta)` fires the mode's `onConversationDeleted({
  conversationId, meta })` for `meta.mode`, fire-and-forget. A throwing or
  rejecting hook is swallowed.

## Descriptor shape

```
{
  id: 'roleplay',              // unique; matches llm_conversations.mode
  label, description, icon,
  requirements: ['llm','image'],
  agent: true,                 // every turn is agentic, so the UI starts with Tools on
  launcher: 'landing'|'sidebar',
  hidden: true,                // never in the picker; conversations made by the owning feature
  setupSchema: {...},          // drives the setup modal
  chatUiUrl,                   // stamped by ExtensionManager from the manifest
  buildTurn({ meta, messages, conversationId, modelRef, contextWindow }),
                               // -> { systemPrompt?, turnPrompt?, postHistoryPrompt?, messages?, samplers?, compact?, tools?, temperature?, modelRef? }
  tools: { name: async (params, ctx) => ... },              // ctx = { conversationId, meta, send, emit }
  onConversationDeleted({ conversationId, meta }),
  delegate: {                  // optional: targets the regular chat's delegate_task can start
    targets: [{ id, label, description, params }] | () => [...],
    start({ targetId, args }), // -> { data (meta.data), message (first user turn), title? } | { error }
  },
}
```

`delegate` is read by [DelegateTargets](delegation/DelegateTargets.md); the
conversation it starts is created with that mode, `data` as its meta, and the
delegating chat as its parent ([DelegationTools](delegation/DelegationTools.md)).

## Why

A shared instance rather than constructor injection: the router is built at
boot inside `core/llm-server`, while extensions activate later through
`core/shell/ExtensionManager`. Threading one instance through both would mean
reworking unrelated wiring, so both sides reach `ChatModeRegistry.shared`.
ExtensionManager also calls `unregisterByExtension` on deactivate.

`buildTurn` receives the `modelRef` this turn resolved to; a mode that spawns its
own agent runs must pass it on, or they use the global default instead. It also
receives `contextWindow` (tokens, or null when unknown). Besides `systemPrompt`
a mode may return `turnPrompt` (written after the newest message's own text:
the place for context that changes every turn, since in the system prompt it
changes the head of the request and a local server then re-reads the whole
history), `postHistoryPrompt` (folded after the newest message, where an
instruction carries the most weight), `messages` (its own trimmed copy of the
thread, honoured only when it ends on the same newest message), `samplers`
(llama-server sampler keys forwarded on the local path only) and
`compact: false` to keep core compaction off a history the mode manages itself;
see [ModeTurnMessages](router/ModeTurnMessages.md).

`notifyConversationDeleted` must be called before the conversation's rows are
removed so the hook can still read meta, and it must never fail or delay the
delete, which is why the hook is not awaited and its errors are dropped.

Sidebar launchers are reserved for always-there utilities (Chat with agent,
Scheduled Task) so the sidebar does not fill up as mode extensions are installed.

## Reply choices (2026-11-09)

A descriptor may say `choices: false`: the listing carries `choices` (true
unless so) and `ChatModeRegistry.allowsChoices(descriptor)` is what
[ChatTurn](router/ChatTurn.md) asks before folding the "Suggest replies"
document into that mode's turns. The roleplay narrator declines: the fence
rode every reply into the history and the stage call's passage.

## Changes (2026-12-24)

A listed mode also carries `badge` (a sidebar row's count as text, '' for none) and `group` (the id of the group of
like modes it folds into in the sidebar, '' for none). Both come from the descriptor and are optional.

# ChatStore

`core/llm-server/ChatStore.js`

Repository for the LLM chat history: conversations, messages, regeneration
variants and per-conversation chat-mode meta. Plain prepared SQL over the
better-sqlite3 handle SettingsDatabase owns; rows come back camelCase.

## Methods

- `new ChatStore(settingsDb)` uses `settingsDb.db` (throws via
  `StoreHandle.requireOpen` when there is no open handle) and prepares every
  statement in `ChatStore.SQL` once. It never closes the handle. `store.db` is
  the raw handle, kept public for legacy callers.
- `onChange(listener)` returns the unsubscribe function. After each committed
  write the listener gets `{ kind: 'conversation' | 'message', op: 'created' | 'updated' | 'deleted', conversationIds }`,
  one call per write (a batch write is one call naming every id), never one
  per row. Conversation writes: `createConversation` (created), every
  `rename`/`set*`/`touch`/`pin`/`archive`/`restoreConversationTimestamps` and
  `setMeta` (updated), `deleteConversation` and `deleteConversations` (deleted). Message writes:
  `addMessage` (created), `updateMessage`, `startVariant`, `setActiveVariant`
  (updated), `deleteMessage`, `clearMessages` (deleted). A write that changed
  no row sends nothing. A throwing listener is logged and never breaks the
  write; a write inside a caller's transaction is reported a microtask later,
  once that transaction committed. See [ChatChangeNotifier](chat/ChatChangeNotifier.md).
  Consumers: [ConversationChangeRelay](ipc/ConversationChangeRelay.md) (the
  chat sidebars) and the phone sync.

Conversations:

- `createConversation({ id?, title?, modelRef?, provider?, toolsEnabled?, disabledTools?, choicesEnabled?, mode?, hidden?, background?, parentConversationId? })`
  returns the hydrated conversation. A caller id is kept (the renderer's
  optimistic id), otherwise `conv_<ms>_<rand>`. Title defaults to `New chat`,
  mode to `chat`. `parentConversationId` (hydrated as such, else `null`) marks a
  sub-conversation a chat delegated to; the sidebar nests it under that chat.
  `background` (hydrated as a boolean) marks a conversation that was not
  started in the chat tab.
- `getConversation(id)` returns the conversation or `null`. Not filtered by
  hidden or archived (the run-history viewer reads hidden rows by id).
- `listSubConversations(parentConversationId)` the conversations delegated from
  that chat, oldest first, hidden and archived included; `[]` for a falsy id.
- `listConversations({ includeArchived = false, includeHidden = false, includeBackground = false, limit = 200, offset = 0 })`
  pinned first, then newest `updated_at`; limit capped at 1000.
- `countBackgroundConversations()` how many rows `includeBackground` adds to
  the default list (background, not hidden, not archived).
- `listBackgroundConversations({ updatedBefore = null })` every row that count
  covers, with no list limit, longest quiet first; `updatedBefore` (an ISO
  time) keeps only the ones last written before it. Read by
  [BackgroundConversationCleanup](ipc/BackgroundConversationCleanup.md).
- `searchConversations(q, { limit = 50, includeArchived = false, includeBackground = false })`
  matches the title or any message content (`LIKE %q%`), one row per
  conversation, never hidden rows; limit capped at 200; blank `q` returns `[]`.
- `renameConversation(id, title)`, `setConversationModel(id, modelRef, provider)`,
  `setConversationTools(id, enabled)`, `setConversationDisabledTools(id, names)`,
  `setConversationChoices(id, enabled)`, `setConversationReasoningEffort(id, position)`,
  `setConversationMode(id, mode)`, `touchConversation(id)`, `pinConversation(id, pinned)`,
  `archiveConversation(id, archived)` each bump `updated_at` and return whether
  a row changed.
- `restoreConversationTimestamps(id, createdAt, updatedAt)` writes both times
  verbatim (no bump); used by [LegacyChatMigration](LegacyChatMigration.md).
- `deleteConversation(id)` deletes messages, meta and the row in one
  transaction; returns whether the row existed. It is `deleteConversations([id])`.
- `deleteConversations(ids)` the batch form: every conversation with its
  messages and meta in one transaction and one `deleted` change naming them all;
  returns the ids that existed (duplicates and blanks dropped). The cascades
  around it live in [ConversationDeletion](ipc/ConversationDeletion.md).

Chat-mode meta:

- `getMeta(conversationId)` always returns `{ conversationId, mode, data, updatedAt }`;
  with no meta row the mode comes from the conversation row (else `chat`),
  `data` is `{}` and `updatedAt` is `null`.
- `setMeta(conversationId, { mode?, data? })` upserts the meta row and writes the
  conversation's `mode` in the same transaction. A missing `mode` or `data`
  keeps the current value. Throws without a conversation id.

Messages:

- `addMessage({ conversationId, role, content?, reasoning?, modelRef?, provider?, tokensIn?, tokensOut?, error?, toolCalls?, variantGroup?, variantActive = 1, createdAt?, parentId?, id? })`
  inserts and touches the conversation in one transaction; returns the message.
  Throws without `conversationId` or `role`. `parentId` is the message this one
  follows: a variant passes its turn's parent (from `startVariant`); omitted, it
  continues the visible thread ([MessageTree](chat/MessageTree.md)`.leafId`),
  found from `listMessageLinks` (id, parent, active flag, time) answered by
  `idx_llm_messages_tree` without reading any body, then put in `listMessages`
  order by `_inThreadOrder`. Reading whole rows here cost 69 ms per call on a
  400-message chat with edit masks in `tool_calls` (twice per turn); now 7 ms.
- `updateMessage(id, patch)` writes only the provided `content`, `reasoning`,
  `tokensIn`, `tokensOut`, `error`, `toolCalls`, `sentContent`; `false` for an
  unknown id. `sentContent` (hydrated from `sent_content`, null by default) is
  the exact text a user turn was sent to the model as, recorded by the chat
  bridge so later turns can replay the tool manuals it delivered
  (`SentForm`); the rest of it was for that one reply.
- `getMessage(id)`, `listMessages(conversationId)` (every variant, oldest first).
- `listActiveMessages(conversationId)` the active branch
  ([MessageTree](chat/MessageTree.md)`.activePath`), with `variantCount` (0
  when the turn has no variants) and, for turns with variants, `variantIndex`
  (1-based, oldest first).
- `getVariants(group)`, `setActiveVariant(messageId)`, `startVariant(messageId)`
  (a reply to regenerate or a prompt to edit; returns
  `{ group, parentId, createdAt }` or `null`).
- `deleteMessage(id)` moves the message's children up to its parent first, so
  the rest of the thread survives (the reparent is scoped to the message's
  conversation, so the tree index finds the children instead of a scan of every
  message body: 119 ms before on the same chat); `clearMessages(conversationId)` (keeps the
  conversation and its meta; backs the roleplay "Restart").

## Behaviour worth knowing

- **Order.** Timestamps are millisecond ISO strings written by the store, not
  SQLite's second-resolution `datetime('now')`; a user message and its
  assistant placeholder land in the same second, so every list orders by
  `created_at, rowid`.
- **Branches.** Messages form a tree through `parent_id`. All variants of one
  turn (regenerated replies, or edited prompts) share `variant_group` (the first
  variant's id) and the turn's parent, and exactly one is active. Each variant
  keeps its own continuation, so switching a variant brings back what followed
  it. A variant is inserted with the original turn's `created_at`, keeping the
  pager in insertion order.
- **Tri-states.** `choices_enabled` is NULL when the chat UI never set it
  (system-owned rows), which the router treats as off. `reasoning_effort` NULL
  means "inherit the Setup default", distinct from an explicit `default` (Auto);
  a blank position clears it, an unknown one is stored as `default`
  (`ReasoningEffort.normalizeDial`).
- **Denylist.** `disabledTools` is stored as a trimmed JSON array, or NULL when
  empty or not an array, so clearing restores the full tool set; it hydrates to
  `[]` when absent.
- **Corrupt JSON.** `tool_calls` and meta `data` that fail to parse come back as
  `{ _raw: text }` (via `JsonColumn.parse`).
- **Hidden** rows (scheduled-task transcripts) are a stronger "archived": out of
  the list and search, still readable by id.
- **Background** rows are conversations that were not started in the chat tab:
  a terminal or IDE Code session
  ([TerminalConversations](../../extensions/code-mode/terminal/TerminalConversations.md)),
  the placement test's chat, and whatever such a conversation delegates. The
  list and search leave them out unless `includeBackground` is passed, which
  is the sidebar's "Show background conversations" toggle
  ([ConversationList](ui/js/chat/sidebar/ConversationList.md)). Unlike hidden
  rows they are the user's own conversations, only held elsewhere.

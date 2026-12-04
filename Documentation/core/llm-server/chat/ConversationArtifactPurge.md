# ConversationArtifactPurge

`core/llm-server/chat/ConversationArtifactPurge.js`

The artifact cascade for conversation deletion, for a batch of conversations at once.

## Methods

- `new ConversationArtifactPurge({ conversationIds, artifactStore,
  artifactDataStore?, artifactTaskStore?, pinnedRootIds? })`
- `execute()` returns `{ purged: rootId[], kept: rootId[], removedIds: versionId[] }`.
  Every chain from `artifactStore.listChainRootIds(conversationIds)` is deleted
  (`artifactDataStore.deleteForRoots(rootIds)`, then `artifactTaskStore.deleteByRoot`
  per chain, then one `artifactStore.deleteRoots(rootIds)`), except chains whose
  root id is in `pinnedRootIds`, which are reparented with
  `reparent(rootId, { conversationId: null, messageId: null })`. The chains count as
  purged only when `deleteRoots` removed rows. `removedIds` are the deleted version
  ids, whose rendered documents the caller removes (`artifactStore.removeFiles`).
  Returns empty lists without conversation ids or an artifact store.

## Why

`ChatStore.deleteConversations` only cascades messages and mode meta. Artifact
chains live in their own tables (`llm_artifacts`, `llm_artifact_data`,
`llm_artifact_tasks`) and would otherwise orphan with their full content,
base64 images and videos included.

A live module pinned to the Dashboard outlives its chat: the widget is a
standing surface, not chat scrollback, so it keeps its saved data and scheduled
tasks and is merely unowned.

Set-based so a 200-conversation delete reads no stored image to find its chains:
the root ids come from the covering root index and the data rows are deleted by
exact root id.

Failures are swallowed: a locked file or missing row must never block the delete
the user asked for, and re-running the purge is harmless.

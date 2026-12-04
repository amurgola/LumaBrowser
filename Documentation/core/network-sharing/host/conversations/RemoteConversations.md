# RemoteConversations

`core/network-sharing/host/conversations/RemoteConversations.js`

The host side of the conversation mirror: runs one call allowed by
[RemoteConversationPolicy](RemoteConversationPolicy.md) on the host's own ChatStore, after
[ConversationVisibility](ConversationVisibility.md) found its target visible, in the desktop chat's reply shapes
(it reuses [ConversationActions](../../../llm-server/ipc/ConversationActions.md)). Built by
[SharingServices](../../../../app/services/SharingServices.md) and set with
`SharingHostService.setConversationBackend`.

## Methods

- `new RemoteConversations({ getChatStore, getChatRouter, deleteConversation, deleteArtifact })`. Both getters are
  lazy. `deleteConversation(id)` is the desktop's cascading
  [ConversationDeletion](../../../llm-server/ipc/ConversationDeletion.md) (published by CoreIpcRegistrar as
  `services.conversationDeletion`); `deleteArtifact(id)` is `ArtifactActions.delete`.
- `invoke(method, args)`: never rejects; a refusal is `{ success: false, error, refused: true }`.
- `chatStore()`, `chatRouter()`, `isVisible(id)`, `isHidden(id)` (exists and hidden; a deleted id is not hidden).

## What a call may do

- `create` takes only a title and a `chat` or `agent-chat` mode; the row is never hidden or background.
- `meta.set` is refused on a conversation whose mode is not continuable, and may only set a continuable mode.
- `artifacts` returns the chain summaries without content or the host-local url; the bytes come one at a time from
  `GET /sharing/artifacts/:id`.
- `artifact.delete` needs the artifact's conversation to be visible.
- `autotitle` runs the host's own `generateTitle`.

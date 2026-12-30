# TurnConversation

`core/llm-server/chat/router/TurnConversation.js`

The conversation side of starting a chat turn.

## Methods

- `new TurnConversation({ chatStore, llmServerService })`.
- `open({ conversationId, regenerateMessageId, editMessageId, userMessage, messages, modelRef, agentMode, disabledTools, choicesEnabled, background })`: `{ convId }` or `{ error }` (`Message to regenerate was not found.`, `Message to edit was not found.` when the edit target is missing or not a user message, `Conversation x not found`). A regeneration's or edit's target message owns the conversation; no id creates one titled by `ConversationTitle.fromText`, carrying `toolsEnabled`, `disabledTools` (array or null), `choicesEnabled` (boolean or null) and `background` (only a literal `true` makes the new conversation a background one, see [ChatStore](../../ChatStore.md)).
- `syncTools(convId, agentMode)` (never throws).
- `rememberDocsSource(convId, on)`: the "@lumabrowser-documentation" pill, a boolean on every chat-UI turn, kept in the conversation meta as `data.docsSources` (`['lumabrowser-documentation']` or `[]`) with the rest of the meta data preserved; written only when it changes, left alone when the caller sends no boolean (scheduled runs, older clients); never throws. See [DocsSourceGrant](DocsSourceGrant.md).
- `rememberMemory(convId, on)`: the gear panel's "Use memory in this chat", a boolean on every chat-UI turn, kept in the conversation meta as `data.memory` with the rest of the meta data preserved; written only when it changes, left alone when the caller sends no boolean; never throws. See [MemoryGrant](../../../memory/MemoryGrant.md).
- `memoryOf(convId)`: whether the conversation has memory switched on, for a turn whose caller does not say (a background task's results); false when it cannot be read.
- `rememberMediaModels(convId, picks)`: the gear panel's image, edit and video model for this chat, an object on every chat-UI turn (`{ image?, edit?, video? }`, `{}` to clear), saved into the conversation meta through [ConversationMediaModels](ConversationMediaModels.md). Left alone when the caller sends no object (scheduled runs, older clients, a surface that could not read the stored picks); never throws.
- `resolveChoices(convId, choicesEnabled)`: persists a boolean and returns it; otherwise the row's value, NULL as off.
- `addUserMessage(convId, userMessage, modelRef, regenerating, editMessageId?, notice?)`: the row, or null when regenerating or empty. With `editMessageId` the new wording is added as a variant of that prompt (`startVariant`: same group, parent and slot), so the edit is a branch with its own reply. `notice` (`{ provider, toolCalls }`) marks a message the app wrote for the model in the user's place (a background task's results): its `provider` (`background-task`) replaces the model's tag and its `toolCalls` (`{ startedBy, backgroundTasks, artifacts }`) are stored on the row, which is what the page draws the notice line from ([TaskNoticeView](../../ui/js/chat/turns/TaskNoticeView.md)).
- `rememberModel(convId, ref)`: conversation and `setLastModelRef`. `pinModel(convId, ref)`: conversation only.
- The provider column written by `open` (new conversation), `addUserMessage`, `rememberModel` and `pinModel` is the base model's: a `profile::` ref is mapped through `llmServerService.modelSettings.baseRef` first.

## Why

The renderer's conversation id can be stale or wrong during a regeneration, which landed variants elsewhere or spawned duplicate rows. A mode's model pin must not change the default for new plain chats.

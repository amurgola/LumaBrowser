# ConversationHolds

`core/llm-server/chat/ConversationHolds.js`

The conversations something outside the chat tab is using right now. A
connected terminal or IDE session holds its conversation
([TerminalSession](../../../extensions/code-mode/terminal/TerminalSession.md));
the timed clean-up of background conversations
([BackgroundConversationCleanup](../ipc/BackgroundConversationCleanup.md)) leaves
a held one alone however long it has been quiet.

## Methods

- `ConversationHolds.shared`: the app's one registry.
- `hold(conversationId)` returns the release function. Releasing twice
  releases once; a falsy id holds nothing.
- `isHeld(conversationId)`: true while at least one holder has not released it.

## Why

An IDE left open over a weekend still has its session. Without the hold the
clean-up would delete the conversation under it and the next prompt would fail
with "conversation not found".

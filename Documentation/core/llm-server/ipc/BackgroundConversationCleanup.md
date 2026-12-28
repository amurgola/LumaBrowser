# BackgroundConversationCleanup

`core/llm-server/ipc/BackgroundConversationCleanup.js`

Clears background conversations (the ones not started in the chat tab): all of
them when the sidebar's Clear asks
([BackgroundConversationsMenu](../ui/js/chat/sidebar/BackgroundConversationsMenu.md)),
and on a timer the ones nobody has written to for the hours
[BackgroundRetentionSetting](BackgroundRetentionSetting.md) gives. Every delete
goes through [ConversationDeletion](ConversationDeletion.md), so the cascades
(artifacts, scheduled tasks, triggers, spills, traces) are the same as a delete
from the sidebar.

## Methods

- `new BackgroundConversationCleanup({ llmServerService, deletion, retention, holds?, now?, timers? })`:
  `holds` defaults to `ConversationHolds.shared`; `now` and `timers` are test
  seams.
- `clearAll()` resolves `{ deleted, failed }` for every background conversation
  [ChatStore](../ChatStore.md) `listBackgroundConversations()` lists, whatever
  its age, pin or holder.
- `clearExpired()` resolves `{ deleted, failed }` for the ones past the
  retention time; deletes nothing while the setting is 0.
- `watch()` starts the timed passes (`FIRST_PASS_MS` one minute after start,
  then every `PASS_EVERY_MS`, an hour) and returns the function that stops them.
  The timers are unreferenced, and a pass that throws waits for the next one.

## What the timed pass keeps

- A conversation written to within the retention hours (its `updated_at`).
- A pinned conversation.
- One a connected terminal or IDE session holds
  ([ConversationHolds](../chat/ConversationHolds.md)).
- A sub-conversation whose chat (its `parentConversationId`) stays. A
  sub-conversation whose chat is gone or is being deleted goes with it.

Hidden and archived rows are never touched: a hidden run transcript belongs to
its scheduled task or trigger.

## Why

Most background conversations are never opened again and only take up space.
The pass is hourly, so a conversation goes between N and N + 1 hours after its
last write. A changed setting takes effect at the next pass, never at once:
lowering the hours does not delete anything the moment the field is saved.

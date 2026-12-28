# EmptyConversationDiscard

`core/llm-server/ui/js/chat/conversation/EmptyConversationDiscard.js`

Removes a conversation the user walked away from before anything happened in
it. A chat mode saves its conversation the moment it starts (the
[ModeLauncher](../modes/ModeLauncher.md) creates it before any message, and so
does the Site API builder's launcher on the host), so a mode that sends no
opening turn left a blank row in the sidebar each time it was started and then
abandoned. Reached as `ctx.emptyDiscard`.

## What counts as "nothing happened"

All of these, in this order:

1. On this surface: a conversation is open, its thread holds no message, no
   reply is being written in it, and the sidebar lists it as neither pinned
   (kept on purpose) nor background (already out of the way). A conversation
   the sidebar does not list leaves no blank row and is left alone.
2. The navigation went somewhere else. Opening the same conversation again is
   not leaving it.
3. On the host: `api.conv.messages(id)` answers an empty list, and
   `api.chat.workspace.info` reports no folder on disk. A Code project opened
   without a task has no message either, but it is the way back to that
   project, so it stays.

A host that does not answer is never read as "empty": a failed messages call
or a failed folder probe keeps the conversation. A surface without the folder
probe (the web app) has no Code tab, so there it counts as no folder.

## Methods

- `onLeave()`: called while the conversation being left is still the active
  one ([ModeLauncher](../modes/ModeLauncher.md)`.leaveActive`, and
  [ScheduledTaskView](../tasks/ScheduledTaskView.md)`.enterRunsView` for the
  task view, which does not run the mode's leave hook). The checks run a
  microtask later, once the caller has set the next `state.activeId`. Deletes
  through `api.conv.delete` (the host's ConversationDeletion, so the mode's
  `onConversationDeleted` clean-up runs), then refreshes the sidebar and the
  landing's start cards. Resolves whether the conversation was removed.
  Nobody awaits it, so it never rejects: a failed repaint is swallowed (the
  next list refresh shows the change).

## Not covered

Closing the app or the chat tab with an untouched conversation open is not a
navigation inside the chat, so that conversation stays until it is left the
next time it is opened.

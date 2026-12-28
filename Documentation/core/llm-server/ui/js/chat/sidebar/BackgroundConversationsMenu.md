# BackgroundConversationsMenu

`core/llm-server/ui/js/chat/sidebar/BackgroundConversationsMenu.js`

The menu on the sidebar's background conversations row ("Show N background
conversations" / "Hide background conversations", see
[ConversationList](ConversationList.md)), opened by a right-click: Clear, which
deletes every background conversation on the host. Drawn through
[RunsMenu](../tasks/RunsMenu.md), the chat's own `.cm-menu`, in place of the
browser's menu. The context component is `ctx.backgroundMenu`.

## Methods

- `new BackgroundConversationsMenu(ctx)`.
- `open(event)`: always swallows the right-click; opens the menu at the pointer
  when the surface has `api.conv.clearBackground` and there is at least one
  background conversation.
- `clear()`: confirms with their count ("Delete all N background
  conversations? This cannot be undone."), calls `api.conv.clearBackground()`,
  returns an open chat that was among them to the landing view, refreshes the
  list and the landing's start cards, and reports how many the host could not
  delete.

## Why

The web app's store has no background conversations and its shim has no
`clearBackground`, so no menu opens there. The delete is one host call by flag,
not a list of ids from the page: the page only knows the ids while the toggle
is on, and the list is capped.

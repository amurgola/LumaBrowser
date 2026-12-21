# ConversationMenu

`core/llm-server/ui/js/chat/conversation/ConversationMenu.js`

A conversation's menu: Rename (themed prompt), Pin/Unpin, Share (a flyout that
opens on hover or click: Copy as Markdown, a public Link while the web backend
runs, Download as PDF or PNG through `api.conv.export`), Copy Logs in dev
builds, Restart and Delete. Feedback items keep the menu open briefly. The
sidebar opens it from a row's dots button or a right-click on the row
([ConversationList](../sidebar/ConversationList.md)).

The menu is a view whose host `.cm-menu` is the list of its entries, drawn by kind:
a plain row (icon and words, `danger` for Delete, disabled while a download runs),
the Share row, and the flyout (`.cm-menu.cm-menu-sub`, a nested list of rows, hidden
until opened, placed beside the Share row or flipped left). An entry shows an outcome
in place ("Copied", "Link copied", "Exporting PDF…", "Saved"); hovering a sibling row
folds the flyout. The Link entry is slotted in under Copy as Markdown when a fresh
status check finds the backend up while the menu is open. The row face is
[TaskTemplates](../tasks/TaskTemplates.md)' `taskFace` transform.

## Methods

- `open(event, conversation)`.
- `restart(conversation)`: confirms, opens it, runs the mode's `onRestart`, clears
  the messages, reloads, then the mode's `startConversation`.

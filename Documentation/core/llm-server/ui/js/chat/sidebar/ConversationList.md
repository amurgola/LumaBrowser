# ConversationList

`core/llm-server/ui/js/chat/sidebar/ConversationList.js`

The sidebar's reactive conversations list, rendered through the `cmConvRow`
ResonantJs template into `cm.visible` so a repaint touches only changed rows.
Scheduled tasks, then triggers sit above every conversation group (hidden while
searching); conversation rows carry a mode tag for extension modes. A
sub-conversation whose `parentConversationId` is in the list follows that chat
with an elbow (`_child`, the `.cm-conv-nest` span), whatever its own date; an
orphan (parent deleted, or not in a search result) stands on its own.

Background conversations (the ones not started in the chat tab: terminal and
IDE Code sessions, the placement test) are left out of the list. The toggle
row under it (`.cm-bg-toggle`, `els.backgroundToggle`, markup in
[Sidebar](Sidebar.md)) reads "Show N background conversations" and, once on,
"Hide background conversations"; it is hidden while there are none and the
toggle is off. The choice is `state.showBackground`, remembered per device in
`localStorage` (`luma.chat.showBackgroundConversations`) and read when the
list is constructed.

## Methods

- `registerTemplates()`: the `cmConvTitle` transform (pin dot plus escaped
  title), the `cmConvRow` and `cmEmptyChats` templates, and the `open`, `menu`
  and `groupdel` handlers (a task row opens its runs view, a trigger row its
  view, a conversation row the conversation; menus likewise).
- `registerList()`: adds the `cm` namespace.
- `render(list)`, `rebuild()` (also re-syncs the mode launcher highlight).
- `refresh()`: conversations (`api.conv.list({ includeBackground })`, which also
  answers `backgroundCount` into `state.backgroundCount`; a surface that
  reports none reads as 0), then (when the API has them) tasks and triggers,
  then `repaintCurrent()`.
- `repaintCurrent()`: whichever list the user is looking at (chats, or either
  artifacts view).
- `search(q)`: `api.conv.search` with the same `includeBackground`; an empty
  term restores the full list. The term is remembered for `applyRemoteChange`.
- `applyRemoteChange(change)`: the host's `conv.onChanged` push
  (`{ conversationIds, listChanged }`). Reloads the conversations and the
  background count and repaints in place: an open search is re-run with its
  term, an artifacts view only gets the toggle updated, the open conversation
  stays open (its header title follows through `main.syncActiveTitle()`), and
  rows repaint through the ResonantJs list, so only changed rows are touched.
  `listChanged: false` (only message bodies rewritten) is ignored; pushes that
  land during a reload fold into one more reload.
- `toggleBackground()`: flips `state.showBackground`, stores it and refreshes.
- `ConversationList.backgroundLabel(count, shown)`: the toggle's text, `''`
  when there is nothing to offer.
- `deleteGroup(label)`: confirms, then deletes every conversation shown under
  that date group (sub-conversations go with their chat's group). Optimistic:
  the rows leave the list and an open one among them falls back to the landing
  before the host answers, and the ids stay out of every repaint (a host push
  included) until it does. One `conv.deleteMany(ids)` call where the api has it;
  a surface without it (the web client's shim) deletes one id at a time. Then
  the list reloads, a landing on screen repaints its start cards
  (`landing.refreshStarts()`), and conversations the host could not delete come
  back with a `ChatModals.alert` naming how many.
- `ConversationList.nest(list)` returns `{ top, children }`: the conversations
  to group by date, and parent id to its sub-conversations in list order.
- `modeTag(mode)`: the mode's label, its raw id until labels load, `''` for chat.

## Device-only pill

A row whose conversation has `localOnly` (the web app, while the host shares its own conversations: one kept only on that device) shows `LOCAL_ONLY_TAG` ("This device") in the mode pill slot.

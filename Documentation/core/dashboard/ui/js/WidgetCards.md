# WidgetCards

`core/dashboard/ui/js/WidgetCards.js`

Makes and keeps the grid cards: one [WidgetFrame](WidgetFrame.md) per placed
widget, found by its chain or widget id.

## Methods

- `new WidgetCards(doc, { remove, reload, chat, schedule })`.
- `card(rootId, title, { kind })` -> the frame (a live card by default, an
  `extension` card with Reload and Remove only); its `element` goes into the
  grid.
- `tombstone(rootId?)` -> a "Missing module" frame with only Remove.
- `find(rootId)`: the placed frame or null; `forget(rootId)` after a removal.
- `setScheduled(rootIds)`: the Scheduled badge on exactly those cards
  ([TaskBadges](tasks/TaskBadges.md)).

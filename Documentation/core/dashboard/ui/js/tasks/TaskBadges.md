# TaskBadges

`core/dashboard/ui/js/tasks/TaskBadges.js`

Shows the Scheduled badge on cards whose chain has an enabled task.

## Methods

- `new TaskBadges(api, cards)`.
- `refresh()`: lists all tasks (`tasks.list()` without a rootId) and calls
  `cards.setScheduled(rootIds)` ([WidgetCards](../WidgetCards.md)).

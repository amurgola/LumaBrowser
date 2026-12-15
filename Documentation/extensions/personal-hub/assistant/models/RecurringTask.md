# RecurringTask

`extensions/personal-hub/assistant/models/RecurringTask.js`

A task the pulse creates ahead of time on a monthly plan: the title and context, the days of the month (and/or the last day of each month), how many days ahead to create it, whether it is on, and the date (YYYY-MM-DD) of the last occurrence it created.

## Fields

- `id`: `requiredText()`
- `title`: `requiredText()`
- `contextId`: `optionalText()`
- `daysOfMonth`: `listOf()`
- `lastDayOfMonth`: `flag()`
- `leadDays`: `number(0)`
- `enabled`: `flag(true)`
- `lastCreatedFor`: `text()`
- `createdAt`: `time()`

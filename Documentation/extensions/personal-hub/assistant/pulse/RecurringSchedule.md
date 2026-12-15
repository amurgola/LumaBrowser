# RecurringSchedule

`extensions/personal-hub/assistant/pulse/RecurringSchedule.js`

Which occurrences of a [RecurringTask](../models/RecurringTask.md) plan are due on a day. Pure and static.

`dueOccurrences(plan, today)` -> `['YYYY-MM-DD']`: every occurrence date after the last one created (`lastCreatedFor`; a new plan starts from today) up to today plus the plan's lead days. A listed day past the month's end (31 in April) falls on the month's last day; `lastDayOfMonth` adds the month's last day (28, 29, 30 or 31). After the app was off it catches up, at most `CATCH_UP_DAYS` (31) back, so a long absence does not flood the board.

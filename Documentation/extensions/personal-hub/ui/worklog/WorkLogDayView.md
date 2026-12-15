# WorkLogDayView

`extensions/personal-hub/ui/worklog/WorkLogDayView.js`

The Work log by day, the default view: each day under its heading, newest first, its entries in the order they happened; an empty day reads "Nothing recorded on this day." (today: "Nothing recorded yet today."). `block(days)` with `days` as `[{ day, entries }]` -> the page's block `{ key: 'days', kind: 'days', items }`, the rows of `.hub-wl-days` in [WorkLogTemplates](WorkLogTemplates.md)' `wlItem` kinds: `dayHead`, `empty`, `quiet` (a run of empty earlier days, `emptyRunLine(run)`) and the entries ([WorkLogEntryRow](WorkLogEntryRow.md)). Each row has a key (the day, the entry id), so a reload keeps the lines that did not change.

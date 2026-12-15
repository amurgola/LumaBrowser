# WorkLogReading

`extensions/personal-hub/ui/worklog/WorkLogReading.js`

Puts Work log entries in reading order for the three views without changing what is stored. Oldest first; entries in the same minute follow a fixed order by kind so a cause reads before its effect (`KIND_ORDER`: an incident before the task it opened, a task created before work on it starts, a session's end before its work is put on the board). A TaskCreated with origin Session ranks just after SessionSkipped. Remaining ties go by exact time, then id.

A TaskCreated with origin Incident is dropped when the IncidentOpened for the same task is in the list: the incident's row names the task on its second line, so the pair reads as one row.

## Methods

- `static forDisplay(entries)` -> the entries to show, in reading order.

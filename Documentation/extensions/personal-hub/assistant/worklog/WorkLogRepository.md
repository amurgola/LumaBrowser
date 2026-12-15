# WorkLogRepository

`extensions/personal-hub/assistant/worklog/WorkLogRepository.js`

Plain queries over hub_assistant_worklog: entries in a time range (a day), of one context in a range, and of one task, always oldest first so they read as one ordered timeline.

Table: `hub_assistant_worklog`, rows as `WorkLogEntry`.

## Methods

- `between(start, end, limit = 5000)`: Entries in [start, end).
- `forContext(contextId, start, end, limit = 5000)`
- `forTask(taskId, limit = 5000)`

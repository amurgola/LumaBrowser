# WorkLogTaskView

`extensions/personal-hub/ui/worklog/WorkLogTaskView.js`

The Work log by task: the loaded entries regrouped by task, the task with the latest activity first, each told oldest to newest with dates, its hand-offs above; entries tied to no task under "Not tied to a task" last. `block(days)` -> the page's block: `{ key: 'groups:task', kind: 'groups', groups }` with one group per task (`section.hub-wl-group[data-task]` through [WorkLogTemplates](WorkLogTemplates.md)`.GROUP`: a `groupHead` with the task's title and its context's tag, the hand-offs part, then the entry rows with their date), or the `empty` block.

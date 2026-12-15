# ConversationJobsText

`core/llm-server/ui/js/chat/jobs/ConversationJobsText.js`

The words of the background-jobs strip. The strip's markup is its own view
([ConversationJobsStrip](ConversationJobsStrip.md)); the lite chat panel's one-line task
status (`extensions/ai-chat/ui/lite-panel/LiteTaskLine.js`) reuses `count` and `line`.
It was `ConversationJobsHtml` while it still built the strip's markup.

## Methods

- `count(running)`: `1 task running`, `2 tasks running`.
- `line(job, isStopping)`: `training · step 240 of 800 · about 11:54 left`, or
  `stopping…` once Cancel was pressed.
- `percent(job)`: 0 to 100 when the job counts steps, else null (no bar).

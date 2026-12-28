# ScheduledTaskView

`core/llm-server/ui/js/chat/tasks/ScheduledTaskView.js`

A scheduled task's runs view in the main pane: schedule facts, the instructions,
Run now (a refusal shows on the button for 2.5 s), Pause/Resume, Edit in chat,
and the run history newest first with the newest expanded. Desktop only (the web
shim has no `schedTasks`); a task deleted underneath falls back to the landing.

## Drawing

One ResonantJs view (`MARKUP` with the [TaskTemplates](TaskTemplates.md)). Run
now writes its outcome onto its own button entry through
[TaskButtonAction](TaskButtonAction.md), so only that button redraws.

## Methods

- `open(taskId)`.
- `ScheduledTaskView.enterRunsView(ctx, leaveMode?)`: clears everything
  conversation-scoped (shared with the trigger view). A conversation left
  before anything happened in it is removed
  ([EmptyConversationDiscard](../conversation/EmptyConversationDiscard.md)).
- `ScheduledTaskView.runRow(run, kinds, { before, after, runId, open })`: one
  run row entry for the `runRow` template (shared with the trigger view).
- `ScheduledTaskView.keyed(parts)`: gives body parts stable keys.

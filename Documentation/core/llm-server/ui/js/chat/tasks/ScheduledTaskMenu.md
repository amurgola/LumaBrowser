# ScheduledTaskMenu

`core/llm-server/ui/js/chat/tasks/ScheduledTaskMenu.js`

The menu on a Scheduled sidebar row and on a task's runs-view title: View runs,
Edit scheduled task, Run now (shows Started or the refusal), Pause/Resume and
Delete (the setup chat stays). Drawn by [RunsMenu](RunsMenu.md); the Run now
outcome is written onto its entry and the menu closes after 1.2 s.

## Methods

- `open(event, task)`.

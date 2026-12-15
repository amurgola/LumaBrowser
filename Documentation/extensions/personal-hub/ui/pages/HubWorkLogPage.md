# HubWorkLogPage

`extensions/personal-hub/ui/pages/HubWorkLogPage.js`

The Hub's Work log page, a tab of the Dashboard: the assistant's record of what got done and what happened, read by day (the default, newest day first, a week at a time with Earlier for the week before; a day with nothing says so), or the same entries regrouped by context or by task. A record to read: no charts, no totals, no counts. Named "Work log" so it is not confused with the timeline on the People page.

It reads through the assistant's door ([AssistantTier](../AssistantTier.md)), `host.call('assistant', 'WorkLogService.byDay', [day, { timeZone }])`, one call per day in the browser's zone, and the Hub's `listContexts`. It reloads, debounced, on the Hub broadcast events listed in the Wiring of [WorkLogService](../../assistant/worklog/WorkLogService.md) and on `context.changed`. A failed load is shown in the notice line (role alert) and stays until the next load.

While the assistant is off (a failed load and `AssistantTier.isOn` false) the page shows its title and one [AssistantOffNote](../widgets/AssistantOffNote.md) (`OFF_TEXT`: `The assistant is off. What gets done, and what broke in, is recorded here once it is on.`, `Assistant settings` opening the settings panel on its Assistant pane), with the view switch and the range hidden. While off it looks again on any assistant event and when the page is shown again (`host.onShown`); on or off, it reads its state again on a save in the settings panel on the page (`hub-assistant-changed`) or in any window (`assistant.SettingsSaved`, through [AssistantTier](../AssistantTier.md)`.onChanged`).

Drawn as one ResonantView (`MARKUP`, the page's `TEMPLATES` for the view switch and the column's blocks, and [WorkLogTemplates](../worklog/WorkLogTemplates.md)): the switch is the list `modes` (`data-view`, `aria-selected`, `is-on`), the notice line `notice` (`is-error` and role `alert` on a failure), and the column the list `blocks` (`off`, `days`, `groups`, `empty`, `foot` with Earlier), each block given by [WorkLogDayView](../worklog/WorkLogDayView.md), [WorkLogContextView](../worklog/WorkLogContextView.md) or [WorkLogTaskView](../worklog/WorkLogTaskView.md). Every line has a key, so a reload keeps the lines that did not change.

## Methods

- `static mount(root, host)` -> dispose: the Dashboard page contract.
- `show(view)`: 'day', 'context' or 'task'.
- `earlier()`: adds the week before.
- `refresh()`: reads every shown day again.

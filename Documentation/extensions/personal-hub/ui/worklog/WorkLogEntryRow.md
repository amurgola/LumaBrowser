# WorkLogEntryRow

`extensions/personal-hub/ui/worklog/WorkLogEntryRow.js`

One line of the Work log: time (with the date in the task view), what happened in the log's words, the context tag, and one detail line: the session's note, why it interrupted, the reply's text, when a hand-off checks back or a parked task comes back, what the answer said, a digest's lines, and the task when the words do not name it.

## Methods

- `row(entry, { withDate, withContext, withTask })` -> the row [WorkLogTemplates](WorkLogTemplates.md)`.ENTRY` draws: `{ key: 'entry:<id>', kind: 'entry', entryId, entryKind, hasDate, time, what, detail, hasContext, contextName, contextColor }` (`data-entry`, `data-kind` on the line; the detail line is hidden while empty).
- `contextTag(contextId)`: the fields of the context's tag ([HubWidgetTemplates](../widgets/HubWidgetTemplates.md)`.contextTagFields`), `hasContext` false for none or an unknown context (the tag is then hidden).

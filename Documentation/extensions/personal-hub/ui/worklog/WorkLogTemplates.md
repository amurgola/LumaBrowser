# WorkLogTemplates

`extensions/personal-hub/ui/worklog/WorkLogTemplates.js`

The markup the Work log's three readings share, as ResonantJs templates (`TEMPLATES`), registered on the view of [HubWorkLogPage](../pages/HubWorkLogPage.md). The look is [WorkLogStyles](WorkLogStyles.md)' `hub-wl-*` classes.

A list of mixed rows is drawn with `res-use="wlItem" res-use-by="kind"`:

| Kind | Template | Row |
|---|---|---|
| `entry` | `ENTRY` (`div.hub-wl-entry[data-entry][data-kind]`, `has-date` in the task view) | [WorkLogEntryRow](WorkLogEntryRow.md)`.row()` |
| `dayHead` | `h3.hub-wl-day-head` | `{ text }`, a day in the day column |
| `day` | `div.hub-wl-day` | `{ text }`, a day inside a context's group |
| `empty`, `quiet` | `div.hub-wl-empty` (`hub-wl-quiet` for a run of empty days) | `{ text }` |
| `contextHead` | `CONTEXT_HEAD`: the context's swatch and name | `{ title, color }` |
| `groupHead` | `GROUP_HEAD`: a task's title and its context's tag, or `No context` | `{ title, hasContext, contextName, contextColor }` |
| `handoffs` | `HANDOFFS`: the title row, then one `HANDOFF` row per hand-off (`wlHandoff`, `wlHandoff:title`) | [WorkLogHandoffs](WorkLogHandoffs.md)`.part()` |

`wlGroup` (`GROUP`) is a context's or a task's `section.hub-wl-group` (`data-context` or `data-task`) whose children are its `parts` in those kinds, so the stylesheet's `:first-child`, `:first-of-type` and `:last-child` rules apply as before. `contextTag` is [HubWidgetTemplates](../widgets/HubWidgetTemplates.md)`.CONTEXT_TAG`.

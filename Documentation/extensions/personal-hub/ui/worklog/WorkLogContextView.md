# WorkLogContextView

`extensions/personal-hub/ui/worklog/WorkLogContextView.js`

The Work log by context: the loaded entries regrouped under each context in the user's order (entries with none, or with a context that no longer exists, under "No context" last). Each context shows its hand-offs first ([WorkLogHandoffs](WorkLogHandoffs.md)), then its entries by day, newest day first, without repeating the context tag. `block(days)` -> the page's block: `{ key: 'groups:context', kind: 'groups', groups }` with one group per context (`{ key, contextKey, taskKey: null, parts }`, drawn by [WorkLogTemplates](WorkLogTemplates.md)`.GROUP` as `section.hub-wl-group[data-context]`: a `contextHead` with its swatch, or a plain `groupHead` for `No context`, the hand-offs part, then `day` and entry rows), or `{ key: 'empty', kind: 'empty', text }` when nothing was recorded.

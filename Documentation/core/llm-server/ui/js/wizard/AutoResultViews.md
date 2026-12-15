# AutoResultViews

`core/llm-server/ui/js/wizard/AutoResultViews.js`

Automatic Setup's progress (Pause; Cancel stops BOTH the chat and the image download), done (per-leg image and music outcome) and error views (the apt line with Copy and "Check again" for missing Linux libraries, else "Try again"; "Use guided setup instead").

## Methods

- `progress(wizard)`: the progress pane with Pause and Cancel (`wz-pause`, `wz-cancel`); Cancel relabels itself "Canceling…" in place.
- `done(wizard)`, `error(wizard)`: the done and error panes; `donePane(autoState, { lines, actions })`: "Local AI is ready" with the image and music leg lines, shared with the first-run window's [AutoStatusPanes](../../../../shell/ui/wizard/auto/AutoStatusPanes.md); `legLine(planned, done, error, doneText, name, retryText)` returns `{ text, tone }` for one leg.
- `copy(pane)`: copies the apt line and shows "Copied" on the button for 1.5 s.

## Globals

Reads `navigator.clipboard` through Clipboard.

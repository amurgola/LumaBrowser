# TriggerHeaderRows

`core/llm-server/ui/js/chat/tasks/TriggerHeaderRows.js`

The trigger header card as plain data for [TriggerView](TriggerView.md): status,
source and fire facts plus the extra facts (agent, expected result keys, fed
artifact, filter, cooldown, batch, approval, quiet hours, memory, bot guard,
held deliveries), the paused reason, the payload-drift notice, a pending
approval with its answer buttons, the source rows (folder, notification tab
and site, page and monitor, or webhook URLs with the secret row and a curl
example) and the action buttons. All text is plain; the view escapes it.

## Methods

- `TriggerHeaderRows.state(info)`: the view state (`trigFacts`, `trigPaused`,
  `trigDrift`, `trigAdopt`, `trigApproval*`, `trigSources`, `trigPrompt`,
  `trigSample`, `trigActions`).
- `facts(t, pending)`, `kind(t)`, `sourceFact(t)`, `extraFacts(t, pending)`,
  `drift(t)`, `approvalButtons(approval)`, `sourceRows(info)`, `actions(t)`,
  `url(scope, text, copyValue, copyTitle, title)`.
- `sourceRows` gives rows by `kind`: `url` (`scope`, `text`, `title`, `copy`
  buttons), `secret` (`placeholder`, the typed `value`, a Save button),
  `error` and `curl`.

# TriggerView

`core/llm-server/ui/js/chat/tasks/TriggerView.js`

A trigger's runs view: the header card ([TriggerHeaderRows](TriggerHeaderRows.md))
with its actions (copy URL or path, use the latest event as the sample, answer a
held approval, save the secret, send a test event, Arm or Pause, Edit in chat)
above the [TriggerSections](TriggerSections.md). Desktop only; a trigger deleted
underneath falls back to the landing.

## Drawing

One ResonantJs view: `HEAD` plus the sections' markup. The secret box is bound
to its row's `value`; copy buttons show a tick for 1.5 s.

## Methods

- `open(triggerId)`.

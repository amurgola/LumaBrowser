# WaitingOnView

`extensions/personal-hub/ui/widgets/WaitingOnView.js`

The waiting-on view: the work the user has handed to someone, each with who has it, how they were asked, when it is due back in plain words ("Back by 3:40 pm", "Overdue since 2:10 pm", "Answered at 2:32 pm, after the 2:10 pm check-back") and the reply when one came. Quiet and short on purpose: it is where the user looks to be reassured that the Hub is doing the remembering, not another board to manage. No counts, no badges; one quiet action per hand-off ("Mark done" for an answered one, "Take it back" otherwise). The overdue choices (nudge, extend, reassign) live on the focus screen's card, not here.

A [HubWidgetBase](HubWidgetBase.md) with `static mount(root, host, { onClose })` drawn through its view: one `handOff` row (`ROW`) per hand-off, keyed by its id so a reload keeps the rows, the reply drawn with the shared snapshot template ([HubWidgetTemplates](HubWidgetTemplates.md)) and the empty sentence as the list's `res-empty`. With `onClose` (in [WaitingOnPanel](WaitingOnPanel.md)) its head ends with a close button that calls it.

## Host calls

- `call('assistant', 'DelegationService.listWaitingOn', [])` to load.
- `call('assistant', 'DelegationService.confirmDone', [delegationId])`, `call('assistant', 'DelegationService.takeOver', [delegationId])`.

Reloads on `assistant.TaskDelegated`, `assistant.DelegationAnswered`, `assistant.DelegationOverdue`, `assistant.DelegationClosed`. It mounts in [WaitingOnPanel](WaitingOnPanel.md), opened from the board widget's head. Empty: "Nothing is handed off. Hand a task off from its detail and it waits here until it comes back."

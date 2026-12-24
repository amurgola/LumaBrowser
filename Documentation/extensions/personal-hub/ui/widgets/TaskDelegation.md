# TaskDelegation

`extensions/personal-hub/ui/widgets/TaskDelegation.js`

The task detail's delegate action: pick who takes the task (the people marked for hand-offs, the suggested person pre-selected; the last choice, "Someone else...", shown only when there is anyone else, reveals a second list of every other contact, whatever its kind, with the quiet line "They will be offered for hand-offs from now on.", and a suggested person who is not marked opens it with them chosen), how they hear about it ("Ask them for me" or "I already asked them", chosen each time; the hand-off button waits for it) and when to check back (the suggestion for the problem's severity pre-selected, with 15 minutes to 2 days beside it). The message, pre-filled with the user's hand-off line, shows only when the assistant sends it. Once handed off it shows who has it and when it is due back, says next to it when a reach-out was not sent and why (a warning-tinted notice, `role="alert"`), and offers "Take it back". Errors stay next to the button.

## Construction

`new TaskDelegation(container, host, { onChange })`: container is the hand-off slot of [HubTaskDetail](HubTaskDetail.md)'s body; onChange runs after a hand-off or a take-back (the board reloads). `open(taskId)` loads and draws.

One ResonantView on the container (`MARKUP`, mode buttons `MODE_BUTTON`) in one of four modes: `loading`, `form`, `handedOff`, or `failed` when the draft could not load. The form's choice (`who`, `other`, `mode`, `minutes`, `message`) lives in the view state, so the hand-off button's disabled state follows it; one error line per mode shows the last error.

## Host calls

- `call('assistant', 'DelegationService.draftFor', [taskId])`
- `call('assistant', 'DelegationService.delegate', [{ taskId, contactId, mode, checkBackAt, message, severity }])`
- `call('assistant', 'DelegationService.takeOver', [delegationId])`
- `call('assistant', 'DelegationService.setHandOffs', [contactId, true])`: after a hand-off to someone picked from everyone else, so they are offered from then on. A refusal there is shown next to the button; the hand-off stands.

`draftFor` answers `people` (the marked people) and `others` (every other contact), each `{ id, name, label }`; the options show the label, so two contacts with one name read apart ("Sam Rowe (Gmail)"). There is no "add a new person" here: a person the Hub has never seen is added from the focus screen's "Who should take this?" card.

## Writing help (2026-12-23)

The hand-off message box is marked `data-writing-help="Hand-off message"` (with a `data-writing-prompt`), so on the Dashboard it gets the app's text editor when focused.

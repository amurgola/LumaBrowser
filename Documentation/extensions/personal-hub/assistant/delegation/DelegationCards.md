# DelegationCards

`extensions/personal-hub/assistant/delegation/DelegationCards.js`

The words and shapes of what a hand-off puts on the one focus screen: the check-back question (a CheckBackTime ruling request with the suggested time pre-filled), the "who should take this" and "how should they hear" prompts, the answered card (confirm it is done), the overdue card (nudge, extend, take over, reassign) and the card saying a reach-out was not sent. Times read in the user's zone ("back by 3:40 pm"). Builds plain fields only; [DelegationService](DelegationService.md) decides when and enqueues them.

## Cards and action ids

| What | Kind, delivery, sound | Actions |
|---|---|---|
| Check-back question | RulingRequest `CheckBackTime`, Now, not dismissable, Time input with the suggestion | `reachOut` and `watchOnly` (when the mode is open) or `accept`; `keep`; `input` for a typed time |
| Who should take this | Delegation, Now, Ruling, Text input "Someone else" | `person:<contactId>` (up to six; primary only for the person a ruling or triage named), `keep`; `input` for a typed name |
| How should they hear | Delegation, Now, Ruling | `reachOut`, `watchOnly`, `keep` |
| Answered | Delegation, Boundary, None | `done`, `notDone`, `takeOver` |
| Overdue | OverdueDelegation, Now with BreakIn when urgent else Boundary; Now with Ruling when a nudge was not sent | `nudge`, `extend`, `takeOver`, `reassign`; Time input |
| Not sent | Delegation, Now, Ruling | `watchOnly`, `takeOver` |

Cards about one hand-off share the dedupe key `delegation:<id>`, so a newer one replaces the live one. Prompts carry the draft in `links`.

## Construction

`constructor({ now, timeZone })`: now is a Date; timeZone the user's IANA zone ('' for the computer's own).

## Methods

- `static blockReason(reason)`: a ReplyBlockReason in plain words.
- `checkBackRequest(draft, { taskTitle, personName, suggestion, note? })` (note: one line said before the question, a person just remembered), `personCard(id, draft, { taskTitle, people, primaryId?, note?, newName? })` (lines: the task's title, then the note, or `NOBODY_MARKED` when there is nobody to offer; a button per person, labelled with `label` when given so namesakes read apart; with `newName`, one more action `newPerson`, "Add <newName> as a new person", before "Keep it myself"), `modeCard(id, draft, { taskTitle, personName, note? })`, `answeredCard(id, delegation, names)`, `overdueCard(id, delegation, { taskTitle, personName, now, suggestion, notice? })`, `blockedCard(id, delegation, names)`.
- `static noMatch(name)` (`Nobody called "<name>" is known yet.`), `static severalMatch(name)`, `static remembered(personName)`, `static added(personName)` (`<Name> was added to your people and will be offered for hand-offs from now on.`): the one line the person card or the next card carries after a typed name.
- `static newName(typed)`: a typed name as a new person's name: trimmed, inner spaces folded, at most `NEW_NAME_MAX` = 60 characters.
- `clock(iso)`: "3:40 pm" today, "Tue 3:40 pm" within the week, else "Jan 14, 3:40 pm".

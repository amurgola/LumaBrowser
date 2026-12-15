# AssessScopeJudgement

`extensions/personal-hub/assistant/judgement/AssessScopeJudgement.js`

The AssessScope [Judgement](Judgement.md) (workstream J): on every item attached to an incident, re-read the whole incident and answer one question: does this tell us anything new about scope (who or what is affected) or severity? Urgency comes from what the signals say together, never from how many there are; nothing here counts signals. The [Correlator](../correlation/Correlator.md) asks it through [AssistantModel](AssistantModel.md) and stores the answer on the [IncidentAttachment](../models/IncidentAttachment.md).

Input `{ incident (severity: the assessed severity so far, null when unknown), items (attached so far), newItem }` -> `{ changedPicture, severity, reason }`. The reason names what was new (the second affected person by name) or why it was an echo.

## The rules (no model)

The scope so far: the systems named by the incident and its items, the people its items show as affected ([ItemReading](../correlation/ItemReading.md)`.affectedKeys`), and whether it already reaches everyone (a machine report that states the system's condition and names no user, or an assessed severity of SuspectedOutage or worse). An event, such as one exception feed entry, that names no user says nothing about who is affected, so it never makes the incident read as reaching everyone. What a machine item states follows [ItemReading](../correlation/ItemReading.md)`.statesCondition`: signal nature State, or an outage-level `severityClaim` (the same rule triage uses); a machine item with neither is an event. In order:

1. **Proven outage**: a machine report that claims an outage ([ItemReading](../correlation/ItemReading.md)`.claimsOutage`: a `severityClaim` of ConfirmedOutage or SuspectedOutage, which intake sets only on State sources, from wording such as "is down" or a failing check) about the same system, or about an incident that names none, raises any incident below ConfirmedOutage to ConfirmedOutage, whatever it was read as before (Informational, Degraded, SuspectedOutage): "<source> reports <system> is failing: this is an outage, not a partial problem." So an incident an exception feed entry opened at Degraded becomes a confirmed outage when the uptime check follows.
2. **Confirmation**: the incident is a SuspectedOutage reported only by people and a machine report about the same system arrives. One that states the system's condition without claiming an outage (for example "disk above 80 percent") raises it to ConfirmedOutage; on any other reading such a report stays flat; an event leaves it flat with "An error in <feed> is consistent with what people reported; one error does not confirm an outage."
3. **Another system**: the new item names a system the incident did not: raised to at least SuspectedOutage (flat, with the reason, when already there).
4. **Another person**: the new item shows someone affected who was not: flat when the problem already reaches everyone ("reports what is already known"), flat when the incident has no identified people to compare with ("the first person to say they are affected; what came before names no one"), so an incident opened by an anonymous feed entry is raised on the second affected person, else raised to at least SuspectedOutage with "A different person, <name>, is affected too".
5. **Echo**: the same person again ("Same person as before (<name>); it adds detail, not scope"), a machine report repeating the same system (one more event: "one more error does not widen the problem"), a message that adds to the conversation without anyone else affected, or a known everyone-wide failure reported again.
6. **Could not tell**: anything else is held flat with "Could not tell whether this adds anything about who or what is affected, so urgency stays as it was." The rules never guess upward.

`WIDER_SCOPE_SEVERITY` is SuspectedOutage: wider scope means "may be broken for more than one", which is a suspicion until evidence confirms it.

## The model

`messages` states the one question, the echo and wider-scope examples of rulings R9 and R10, "never from how many there are", that a machine signal claiming an outage proves one whatever the problem was read as, that one of nature State without that claim confirms only what people claimed, and that one of nature Events never does by itself, then sends the problem, the signals so far and the new one, each with its `nature` (State, Events, or null for a person, from `ItemReading.nature`) and its `claim`. `parse` reads the last JSON object; a missing `changedPicture` or `reason`, or a severity outside [Severity](../models/Severity.md), makes it unusable, so the rules answer. The Correlator still applies its own rule on top: urgency changes only when `changedPicture` is true and the severity is higher than before.

## Methods

- `kind`: `AssessScope`.
- `messages(input)`, `parse(text)`, `fallback(input)`, `label()`.

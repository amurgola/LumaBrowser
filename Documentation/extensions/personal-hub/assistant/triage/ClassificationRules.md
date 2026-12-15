# ClassificationRules

`extensions/personal-hub/assistant/triage/ClassificationRules.js`

The ClassifyItem judgement's rules: a deterministic, conservative reading of one inbound item from its words alone, used whenever no model answers (no model service, the model switched off, a failed or unusable reply). English wording only.

## Readings

Tried in order; the first that matches wins.

- A newer message on the thread that says all clear ("never mind", "back up", "fixed now"): Informational, Update.
- A machine item (Monitor, ScheduledTask, Platform) with a `severityClaim`: the claim, with ConfirmedOutage read as SuspectedOutage (TriageVerdict confirms it, since the machine signal is evidence).
- A machine item with nature State and no claim: all clear, outage wording (SuspectedOutage), one user's failed sign-in (Informational, Problem), a partial problem (Degraded), else Informational.
- A machine item that is one event (nature Events, or no nature and no claim, see [MachineSignal](MachineSignal.md)): all clear, one user's failed sign-in (Informational, Problem), outage or error wording (Degraded: an error happened, never an outage), else Informational. Never needs detail.
- A person: spam, all clear, outage wording ("is down", "nobody can log in", "everything is failing": SuspectedOutage), a forgotten password or locked account (OpenRequest, Request), a partial problem ("slow", "broken", "rejected", "error": Degraded), vague wording ("acting weird", "something is off": SuspectedOutage that needs detail), then needs-you-now (ImmediateRequest), a deadline beside an ask (DeadlineRequest), an idea (OpenRequest, Idea), a request (OpenRequest), small talk or venting (Informational, Social), a question, else Informational.
- Wording never confirms an outage here; nothing here reads ConfirmedOutage.

Who is needed: a person from the `people` candidates (not the sender) asked to take it ("ask Sam to", "Sam should", "@Sam") gives Other with their id; a call for anyone gives Unclear; else User. The affected system is the item's own, or the noun in "the X is/isn't/'s" for a problem. Questions for a vague report are `DETAIL_QUESTIONS`. Confidence stays at or below 0.55.

The summary is the title and the content (and a follow-up's), clipped to 140 characters, without a mail notification
heading that only repeats the title (`From: Dana Cole - glitch?` under the title `glitch?`,
[SpokenTitle](../signals/SpokenTitle.md)`.withoutMailHeading`), so a mail read at its source sums up as
"glitch? The export page is blank ..." (added by R1).

## Methods

- `classify(input)`: `{ item, followUp?, people? }` to a complete ClassifyItem result.

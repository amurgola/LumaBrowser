# FakePriorityEngine

`extensions/personal-hub/assistant/fakes/FakePriorityEngine.js`

Fake PriorityEngine: decides by the rulings it was given (DefaultRulings unless a test passes others) with Ruling.pick over the facts the request carries (personIsPriority and timeWindow may be passed in, since the fake has no contacts or clock rules), else Debrief (Drop for Spam); Debrief while Idle becomes Digest; a Park gets its resurface time; an Interrupt enqueues its card on the given stage. Keeps decisions in memory, emits DecisionMade and DecisionCorrected. Scripting decide replaces all of that.

## Construction

`constructor({ rulings = DefaultRulings.list(), stage = null, ...options } = {})`: stage: a StageService (or its fake) or null.

## Methods

- `decide(request)`: request: { item, triage, at?, focusState?, supersedesId?, personIsPriority?, timeWindow? }.
- `correct({ decisionId, direction })`
- `addRuling(ruling)`
- `explain(decisionId)`
- `handleCard(resolution)`

Stands in for [PriorityEngine](../priority/PriorityEngine.md). It is for tests and for building against before the real class exists; nothing in the app uses it.

# FakeTriageService

`extensions/personal-hub/assistant/fakes/FakeTriageService.js`

Fake TriageService: answers what a test scripted for triage (a TriageResult or its fields, or a function of the item), else an Informational Update for a person and a SuspectedOutage Problem for a machine item, with the evidence of every investigator given that applies. Keeps results in memory and emits ItemTriaged.

## Construction

`constructor({ investigators = [], ...options } = {})`

## Methods

- `triage(item, options = {})`
- `retriage(itemId, options = {})`
- `latest(itemId)`
- `markAsked(itemId)`

Stands in for [TriageService](../triage/TriageService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.

# FakeDebriefService

`extensions/personal-hub/assistant/fakes/FakeDebriefService.js`

Fake DebriefService: the held queue in memory. atBoundary ranks by what a test scripted for rank (a function from the held items to an ordered list) or else oldest first, shows the top cap (3 unless given) and, with a stage, enqueues one Boundary card each. Emits ItemHeld and DebriefAnswered.

## Construction

`constructor({ stage = null, cap = 3, ...options } = {})`: stage: a StageService (or its fake) or null; cap: the debrief cap.

## Methods

- `hold({ item, decision, kind = DebriefKind.CLASSIFY })`
- `atBoundary(boundary)`
- `answer(debriefItemId, { action })`
- `releaseToDigest()`
- `handleCard(resolution)`

Stands in for [DebriefService](../debrief/DebriefService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.

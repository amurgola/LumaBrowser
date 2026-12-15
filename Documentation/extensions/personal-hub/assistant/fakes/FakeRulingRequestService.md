# FakeRulingRequestService

`extensions/personal-hub/assistant/fakes/FakeRulingRequestService.js`

Fake RulingRequestService: requests in memory with the dedupe rule (an open request with the same key is returned instead), one card each on the given stage (Now with the Ruling sound, or Boundary and silent), and the events RulingRequested and RulingAnswered. atBoundary returns the open requests and raises nothing new.

## Construction

`constructor({ stage = null, ...options } = {})`

## Methods

- `ask(request)`
- `answer(requestId, { answerId, value = null })`
- `withdraw(requestId)`
- `listOpen()`
- `settled(dedupeKey)`
- `handleCard(resolution)`
- `atBoundary(boundary = {})`: every open request already has its card from ask, so it returns the open requests (an empty list when nothing waits); scriptable like the others.

Stands in for [RulingRequestService](../debrief/RulingRequestService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.

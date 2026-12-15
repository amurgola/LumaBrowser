# FakePulseService

`extensions/personal-hub/assistant/fakes/FakePulseService.js`

Fake PulseService: no timer; tick(at) does the contract's steps against whatever collaborators it was given (a task store, delegations, a backlog ranker, a digest service, a ruling request service), skipping any it was not given, and raises DigestDue when at reaches a slot of the given digest times (in UTC). offerNextTask enqueues one NextTask card on the given stage. Emits DigestDue and BacklogRanked.

## Construction

`constructor({ tasks = null, delegations = null, backlog = null, digests = null, requests = null, stage = null, push = null, digestTimes = [], ...options } = {})`

## Methods

- `start()`
- `stop()`
- `tick(at)`
- `offerNextTask({ excludeTaskIds = [] } = {})`
- `pushInterrupt({ title, body = '', refs = {} })`
- `handleCard(resolution)`

Stands in for [PulseService](../pulse/PulseService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.

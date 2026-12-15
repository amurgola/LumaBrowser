# FakeFocusSessionService

`extensions/personal-hub/assistant/fakes/FakeFocusSessionService.js`

Fake FocusSessionService: one session in memory, the state changes the contract names, and its events (FocusStarted, FocusEnded, FocusSkipped, BoundaryReached, FocusIntervalEnded), in line with the real service: `start({ taskId, title, intervals })` ends a running session first (FocusEnded, no boundary) and takes its state from the first interval; `advance()` only marks the running interval as ended (`intervalEndedAt`, FocusIntervalEnded once) and never changes the state; `takeBreak()` and `resume()` move to the next interval of that kind.

## Construction

`constructor(options = {})`

## Methods

- `current()`
- `focusState()`
- `start({ taskId = null, title = '', intervals = FakeFocusSessionService.DEFAULTINTERVALS } = {})`
- `takeBreak()`
- `resume()`
- `advance(at)`
- `end({ note = '' } = {})`
- `skip({ note = '' } = {})`
- `addNote(sessionId, note)`

Stands in for [FocusSessionService](../focus/FocusSessionService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.

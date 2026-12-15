# FocusSessionService

`extensions/personal-hub/assistant/focus/FocusSessionService.js`

Focus sessions (workstream C): one task at a time in planned work and break intervals, with keep working, take the break, or skip, and an optional end note. Ending or skipping is a boundary: the debrief and the next-task offer follow on the same screen.

See [Contracts](../Contracts.md); how to construct and wire it is on [StageService](StageService.md#wiring).

## Contract

```text
Contract (frozen; C fills in this class):
  current() -> FocusSession | null: the running session (working or on a break).
  focusState() -> FocusState: Working, Break, or Idle when no session runs.
  start({ taskId?, title?, intervals? }) -> FocusSession: intervals default to the settings' work and break
    minutes; a running session is ended first (no note). Emits FocusStarted { session }. (C adds `title`: off-board
    work, a session on no board task, named by what the user typed.)
  takeBreak() / resume() -> FocusSession: no events beyond the stage's own state change.
  advance(at?) -> FocusSession | null: when the running interval's time is over, marks it so (intervalEndedAt)
    once and emits FocusIntervalEnded { session, interval, sound: 'Interval' } (the softer cue). The state does not
    change: the user takes the break or keeps working when ready. Never a boundary.
  end({ note? }) -> FocusSession: state Ended. Emits FocusEnded { session }, then BoundaryReached { kind: 'End',
    session }.
  skip({ note? }) -> FocusSession: state Skipped. Emits FocusSkipped { session }, then BoundaryReached { kind:
    'Skip', session }.
  addNote(sessionId, note) -> FocusSession: the optional note, given after the end (one keystroke skips it).
Never: blocks moving on for a note, or treats a break as a boundary.
```

## Construction

`constructor({ sessions, settings, bus, now = () => new Date() })`: sessions: [FocusSessionRepository](FocusSessionRepository.md); settings: [AssistantSettingsRepository](../AssistantSettingsRepository.md); bus: [AssistantEventBus](../events/AssistantEventBus.md); now().

## Behaviour

- `start` takes `{ taskId }` for a board task or `{ title }` for off-board work: the session then has `taskId` null and the trimmed `title` (with a task, `title` is `''`; with neither, an untitled session). It plans `[Work workMinutes, Break breakMinutes]` from the settings unless intervals are given, and starts in the first interval's state. A running session is closed first as `Ended` with no note and emits `FocusEnded` only: no `BoundaryReached`, since the user is changing what the session is on, not leaving focus.
- Only the user moves between intervals. `takeBreak` moves now to the next `Break` interval after the running one (cycling); a plan with no break gets one of the settings' break length added. `resume` (keep working) moves now to the next `Work` interval. Either starts the interval's time from that moment and clears `intervalEndedAt`, and is a no-op in the state it asks for. Neither emits an event: the stage hears them through `watch`.
- `advance(at?)` does nothing until the running interval is over at `at` (default now), and nothing again once it has marked it. The first time, it sets `intervalEndedAt` to `at`, tells watchers `advanced`, and emits `FocusIntervalEnded { session, interval (the one whose time ran out), sound: 'Interval', soundId }`, where `soundId` is `AssistantSettings.soundFor('Interval')` (`''` when muted). The state stays Working or Break: the screen's line becomes "Break when you are ready" or "Back to work when you are ready". It is never a boundary. No session: null.
- `end` and `skip` throw `No focus session is running.` without one; the note is trimmed. `addNote` throws for an unknown session.
- `watch(listener) -> unsubscribe` (beyond the contract): `listener(change, session)` for every change of a session, before its events, with `change` one of `CHANGES`: `started`, `break`, `resumed`, `advanced`, `ended`, `skipped`. [StageService](StageService.md) watches, which is how a break or a resume reaches the screen. A failing listener is logged and never stops the others.

## Methods

- `current()`, `focusState()`
- `start({ taskId, title, intervals })`
- `takeBreak()`, `resume()`
- `advance(at)`
- `end({ note })`, `skip({ note })`
- `addNote(sessionId, note)`
- `watch(listener)`

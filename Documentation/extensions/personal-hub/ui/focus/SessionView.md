# SessionView

`extensions/personal-hub/ui/focus/SessionView.js`

The focus screen while a session runs: the task title in the one display size (`--text-xl` times 1.8; for off-board work the session's typed `title`, shown exactly like a task title; `Focus session` when there is neither; `titleOf(session, task)`), where it lives, the still timer line ([FocusTimer](FocusTimer.md)) and the session's actions with their keys shown as small keycaps.

- Working: `Take the break` (B), `Skip to another task` (S), `Done` (D). No primary: nothing orange on the screen all day, also after the work interval's cue, when the line says `Break when you are ready` and `Take the break` stays a plain action.
- On a break: `Keep working` (K, the primary, also Enter), `Skip to another task` (S), `Done` (D). After the break's cue the line says `Back to work when you are ready`.
- `act(name)` runs `takeBreak`, `resume`, `skip` or `end`.

## Methods

- `new SessionView({ session, task, act })`; `focusTarget(root)`, `keys()`; `static titleOf(session, task)`.
- `row()` -> the screen row [FocusTemplates](FocusTemplates.md)`.SESSION` draws: `{ key: 'session:<id>', kind: 'session', sessionId, sessionState, title, where, timer, actions: [{ name, label, letter, primary }] }`. The key is the session's, so a change of state (the break, the interval's end) keeps the screen's elements and rewrites only what differs.
- `sessionAct(action)`: a click on one of its buttons runs `act(action.name)`.

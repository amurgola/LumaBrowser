# FocusSessionRepository

`extensions/personal-hub/assistant/focus/FocusSessionRepository.js`

Plain queries over hub_assistant_focus_sessions: the running session (working or on a break), recent sessions, and sessions that started in a time range.

Table: `hub_assistant_focus_sessions`, rows as `FocusSession`.

## Methods

- `running()`: The session working or on a break, or null.
- `recent(limit = 20)`
- `startedBetween(start, end)`: Sessions started in [start, end), oldest first.

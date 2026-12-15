# AlertWording

`extensions/personal-hub/assistant/signals/AlertWording.js`

Reads the severity a machine message claims from its own words: an all-clear ("resolved", "back up") claims Informational, a stated outage ("is down", "unreachable", "health check failed") claims ConfirmedOutage, anything else claims nothing. Only a source tagged as stating a condition (State) is read this way; an event feed's words claim nothing.

## Methods

- `static claimOf(text)`: `Informational`, `ConfirmedOutage` or null. The all-clear is tested first, so "is back up" is never read as down.

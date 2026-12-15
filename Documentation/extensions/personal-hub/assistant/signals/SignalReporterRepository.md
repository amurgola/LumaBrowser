# SignalReporterRepository

`extensions/personal-hub/assistant/signals/SignalReporterRepository.js`

Plain queries over hub_assistant_reporters: registered callers of the reporting entry point, the live (not revoked) one with a token hash, noting when one was last seen, and revoking one.

Table: `hub_assistant_reporters`, rows as `SignalReporter`.

## Methods

- `liveByTokenHash(tokenHash)`: The reporter with this token hash that is not revoked, or null.
- `listAll()`
- `touch(id, at)`
- `revoke(id, at)`

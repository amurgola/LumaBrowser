# CredentialSseStream

`core/network-sharing/host/events/CredentialSseStream.js`

Base class of a long-lived server-sent-events stream to one signed-in sharing client that needs a share flag.
Subclasses: [SharingEventStream](SharingEventStream.md) and
[DashboardEventStream](../dashboard/DashboardEventStream.md).

## Methods

- `new CredentialSseStream(service, { setIntervalFn, clearIntervalFn })`.
- `run(req, res)`: 403 `{ error }` unless the credential's effective flags include `_flag()`; otherwise opens the
  stream ([SseChannel](../llm/SseChannel.md), `retry: 5000`), sends `_replay()`, follows `_follow()` and writes a
  `: ping` comment every 25 s.
- `_sendGated(send)`: re-reads the credential from the request (bearer, `?token=` or the `luma_share_token`
  cookie, see [SharingCredentialReader](../SharingCredentialReader.md)) through `verifyCredential` and the flag
  before each frame; a revoked key, a removed user, a flag turned off or sharing turned off ends the stream. The
  heartbeat runs the same check.

## Subclass contract

`_flag()`, `_refusal()`, `_follow()` (returns the unsubscribe), optional `_replay()`.

# AuthUsageLog

`core/shared/auth/AuthUsageLog.js`

Records what authenticated callers do, at the level the host chose
([UsageLevel](UsageLevel.md)). Every surface and every extension verifier
reports use here.

## Methods

- `new AuthUsageLog({ db, store, activityLog = null })`: `db` is the
  [SettingsDatabase](../../database/SettingsDatabase.md) that holds the level,
  `store` the [UsageStore](../../network-sharing/UsageStore.md), `activityLog`
  the [ActivityLogService](../../activity-log/ActivityLogService.md). Without an
  activity log the verbose entries are dropped and the counts are still kept.
- `level()`: the saved level (setting `core.auth.usageLevel`), `counts` when
  none or an unknown one is stored. It is read on every call, so a change
  applies at once.
- `setLevel(level)`: `{ success: true, level }`, or
  `{ success: false, error }` for an unknown level, which leaves the saved one.
- `record(principal, delta)`: banks one request's use against `principal.id`.
  `delta` is `{ tokens, images, videos }` with, optionally,
  `{ model, promptTokens, completionTokens }`, which are left out of the store
  at `counts`. At `verbose` it also writes a log entry. A principal without an
  id is ignored.
- `usageOf(principalId)`: the stored counters
  (`{ totalTokens, images, videos, updatedAt, models? }`).
- `follow(registry)`: logs the verifications an
  [AuthVerifierRegistry](AuthVerifierRegistry.md) announces, at `verbose` only.
  Returns the unsubscribe.

## Activity log entries

Written under the caller `core.auth` ("Authentication and usage"), so they show
in the Logger with everything else and follow its retention:

- `verify`: result `success` for a verified credential, `failure` for a refused
  or throttled one. The summary reads like
  `verified: <label> (password) on sharing GET /sharing/client`; the details
  hold the outcome, realm, scheme, type, verifier, principal id, IP, method and
  path. The secret is never written.
- `usage`: result `info`, for example `Sam used 15 tokens, 1 images on <model>`,
  with the principal and the delta as details.

An entry that cannot be written is dropped; logging never fails a request.

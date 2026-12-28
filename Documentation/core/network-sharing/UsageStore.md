# UsageStore

`core/network-sharing/UsageStore.js`

Lifetime consumption counters per authenticated caller (LLM tokens, images,
videos), keyed by the id of its [AuthPrincipal](../shared/auth/AuthPrincipal.md):
a paired device, a named user, an API key, or whatever an extension's verifier
accepted. Each caller can also have one line per model. Stored under
`core.sharing.usage` as `{ [principalId]: { totalTokens, images, videos,
updatedAt, models? } }`. Extends
[SettingsValueStore](../database/SettingsValueStore.md).

[AuthUsageLog](../shared/auth/AuthUsageLog.md) decides what reaches it: at the
`counts` level the delta arrives without a model, so no model lines are written;
at `models` and `verbose` ([UsageLevel](../shared/auth/UsageLevel.md)) it
arrives whole.

## Methods

- `new UsageStore(db)`.
- `record(principalId, { tokens, images, videos, model, promptTokens,
  completionTokens })` adds the deltas. Negative, NaN and non-numeric deltas
  count as zero, fractions are floored, and a record whose `tokens`, `images`
  and `videos` are all zero (or an empty principalId) writes nothing. A delta
  that names its `model` also adds one request and its counts to that model's
  line; model names are cut at 200 characters.
- `get(principalId)` returns `{ totalTokens, images, videos, updatedAt }`, zeros
  and null for an unknown caller. `models` is there only once a model line
  exists: `{ [model]: { requests, promptTokens, completionTokens, totalTokens,
  images, videos } }`.
- `remove(principalId)` drops one caller's counters, model lines included.
- `UsageStore.STORAGE_KEY`, `UsageStore.MODEL_MAX_LENGTH`.

# TurnUsageMeter

`core/network-sharing/host/llm/TurnUsageMeter.js`

Counts one shared LLM turn's consumption and banks it against the caller that
ran it (a paired device, a user or an API key) exactly once.

## Methods

- `new TurnUsageMeter(service, credential, model = null)` (`service.recordUsage`, `credential` = `req.sharingToken`,
  `model` = the model ref the client asked for).
- `setModel(model)`: the model that really answers, when it is not the one the client named (an agent's pinned
  model); an empty value is ignored.
- `setUsage(usage)` (null ignored; the latest report wins), `usage()`.
- `countArtifact(artifact)`: counts `image` and `video` artifacts.
- `bank()`: once, `service.recordUsage(credential, { tokens, images, videos, model, promptTokens, completionTokens })`.
  The last three are kept only at the usage levels that track models
  ([UsageLevel](../../../shared/auth/UsageLevel.md)).
- `TurnUsageMeter.totalTokens(usage)`: `total_tokens`, else prompt + completion, 0 for none.

## Why

A turn can end in done, error, cancel or disconnect, sometimes more than one
of them; banking once keeps the counters honest. For agent turns the latest
usage is the cumulative context fill, not a per-iteration sum. Artifacts are
already persisted when announced, so they count even if the turn fails.

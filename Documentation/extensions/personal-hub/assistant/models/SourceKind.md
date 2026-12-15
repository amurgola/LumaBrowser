# SourceKind

`extensions/personal-hub/assistant/models/SourceKind.js`

Who or what an inbound item came from: a person writing, a monitor (a tagged exception feed or uptime alert), a scheduled check reporting in, or a platform alert (a cloud provider notice). Only Person items are messages from someone; the other three are machine signals and count as evidence.

## Values

`Person`, `Monitor`, `ScheduledTask`, `Platform`

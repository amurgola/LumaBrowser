# UsageLevel

`core/shared/auth/UsageLevel.js`

How much the host records about what authenticated callers do. Each level
includes the ones before it. [AuthUsageLog](AuthUsageLog.md) applies it.

## Levels

- `COUNTS` (`counts`, the `DEFAULT`): lifetime tokens, images and videos per
  caller.
- `MODELS` (`models`): also requests, prompt and completion tokens, images and
  videos per model for each caller.
- `VERBOSE` (`verbose`): also one activity log entry per announced credential
  check and per metered request.

## Methods

- `UsageLevel.normalize(level)`: the level, or `DEFAULT` for an unknown value,
  so a bad setting never records more than the host asked for.
- `UsageLevel.tracksModels(level)`: true from `models` up.
- `UsageLevel.logsRequests(level)`: true at `verbose`.
- `UsageLevel.ALL`: the levels in order, lowest first.

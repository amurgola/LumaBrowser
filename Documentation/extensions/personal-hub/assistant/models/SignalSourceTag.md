# SignalSourceTag

`extensions/personal-hub/assistant/models/SignalSourceTag.js`

The user's tag on a source that is really a machine (I): the source (a SourceKey: a channel, or a sender, on one app), what kind of machine signal it is (monitor, scheduled task, platform; never a person), the context and the system it speaks for, a label, and when it was made and changed.

## Fields

- `id`: `requiredText()`
- `sourceKey`: `requiredText()`
- `sourceKind`: `oneOf(SourceKind, SourceKind.MONITOR)`
- `contextId`: `optionalText()`
- `system`: `text()`
- `label`: `text()`
- `signalNature`: `oneOf(SignalNature)`. whether the source states a system's condition (State: an uptime or platform alert) or sends events (Events: an exception feed, a log); unsaid, the default of its kind (addition, I). See [SignalNature](SignalNature.md).
- `createdAt`: `time()`
- `updatedAt`: `time()`

## Construction

`constructor(values = {})`: a missing `signalNature` (a new tag that does not say, or an older row from before the column) becomes `defaultNature(sourceKind)`.

## Static

- `NATURE_BY_KIND`: Monitor: Events; Platform: State; ScheduledTask: State.
- `defaultNature(sourceKind)`: the nature a tag of that kind has when the user did not say.

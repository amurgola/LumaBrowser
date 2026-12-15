# AssistantSettings

`extensions/personal-hub/assistant/models/AssistantSettings.js`

The user's assistant settings (P8: nothing here is about one person; the defaults are the product's): whether the assistant is on, its display name and the user's name, the disclosure line every reply opens with and the hold message, the debrief cap, the digest times, the working week, the sound of each cue (or muted), the length of work and break intervals, what reaches the user's devices, the ready hand-off line of a delegation and the line that tells someone their problem is already known. disclosure(), holdLine(), hold(), handoff() and knownIssue() fill in the names.

## Fields

- `enabled`: `flag(false)`. Off until the user turns the assistant on.
- `assistantName`: `text(AssistantSettings.ASSISTANT_NAME)`
- `userName`: `text('')`
- `disclosureLine`: `text(AssistantSettings.DISCLOSURE_LINE)`
- `holdMessage`: `text(AssistantSettings.HOLD_MESSAGE)`
- `debriefCap`: `number(AssistantSettings.DEBRIEF_CAP)`
- `digestTimes`: `listOf()`
- `workHours`: `record(WorkHours, { required: true })`
- `sounds`: `object()`
- `muted`: `flag(false)`
- `workMinutes`: `number(25)`
- `breakMinutes`: `number(5)`
- `deviceDelivery`: `oneOf(DeviceDeliveryMode, DeviceDeliveryMode.DELIVER_ALL)`
- `handoffLine`: `text(AssistantSettings.HANDOFF_LINE)`. The ready hand-off line of a delegation (K) in the user's wording; `{task}` is filled in with the task's title. Default: "Could you look at this and tell me when it is done? {task}" (added by K)
- `knownIssueLine`: `text(AssistantSettings.KNOWN_ISSUE_LINE)`. What a person who reports an open problem is told: the KnownIssue reply, after the disclosure line. Default: "This problem has already been reported, so it is known." (true whatever the problem is, and promises nothing). Optional addition from the section 9 fixes; there is no settings UI for it yet.
- `checks`: `listOf()`. The user's checks as data (I, addition), one plain object each: `{ type, id, name, contextId, system, intervalMs, enabled, ...what the type reads }`; the signals [CheckCatalog](../signals/CheckCatalog.md) checks each entry, so a broken one never breaks these settings. Written by the settings section through `CheckScheduler.save` and `remove`. Empty: none.
- `investigators`: `listOf()`. Triage's MCP investigators (B, addition), one plain object each in the shape of [McpInvestigatorConfig](../triage/McpInvestigatorConfig.md); empty: none.
- `repliesEnabled`: `flag(false)`. Added by workstream E: the master switch of the reply layer. Until the user turns
  it on, the assistant sends nothing to anyone and asks no reply permission; every attempt is blocked with
  `RepliesOff`.

## Construction

`constructor(values = {})`

## Methods

- `disclosure()`: The disclosure line with the names filled in.
- `holdLine()`: The hold text alone, names filled in.
- `hold()`: The standard hold message: the disclosure line, then the hold text.
- `handoff(taskTitle)`: The hand-off line with the names and the task's title filled in.
- `knownIssue()`: The known-issue line with the names filled in.
- `soundFor(cue)`: The sound id of a cue (a Sound value), or '' when muted or switched off.

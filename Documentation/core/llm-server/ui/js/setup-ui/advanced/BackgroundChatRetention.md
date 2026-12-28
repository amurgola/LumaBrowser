# BackgroundChatRetention

`core/llm-server/ui/js/setup-ui/advanced/BackgroundChatRetention.js`

The Data sub-tab's "Background conversations" card: the hours a background
conversation is kept after its last message before the app clears it
([BackgroundRetentionSetting](../../../../ipc/BackgroundRetentionSetting.md),
[BackgroundConversationCleanup](../../../../ipc/BackgroundConversationCleanup.md)).
0 keeps them all.

## Methods

- `new BackgroundChatRetention({ api, doc? })`: `api` is `window.llmDiagAPI`.
- `wire()` (once): mounts the view and reads the stored hours; the field is
  locked until they arrive, and stays locked on a surface without the setting.
- `load()`, `save()`, `settled()`, `BackgroundChatRetention.savedText(hours)`.

## Why

`save()` runs on the field's `change` (blur or Enter), never per keystroke:
typing 24 passes through 2, and 2 hours would be a real setting. The field then
shows the hours the host kept, which differ from the entry when it was blank or
out of range.

## ResonantJs

A ResonantView over `#cardBackgroundChats` (no markup; `llm-tab.html` holds the
bindings): `#backgroundRetentionHours` is bound to `hours` with
`res-onchange="res.save"` and `disabled: !ready`; `#backgroundRetentionStatus`
shows `status`.

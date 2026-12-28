# BackgroundRetentionSetting

`core/llm-server/ipc/BackgroundRetentionSetting.js`

How long a background conversation (one not started in the chat tab, such as a
terminal or IDE session) is kept after its last write, in whole hours. Read by
[BackgroundConversationCleanup](BackgroundConversationCleanup.md) at each pass
and edited in Setup, Advanced, Data
([BackgroundChatRetention](../ui/js/setup-ui/advanced/BackgroundChatRetention.md)).

## Methods

- `new BackgroundRetentionSetting(settingsDb)`.
- `get()` `{ hours }`, normalised.
- `set(hours)` stores and returns `{ hours }`, normalised.
- `BackgroundRetentionSetting.normalize(value)`: a number (or numeric text)
  becomes a whole number of hours from 0 to `MAX_HOURS`; anything else is the
  default.
- `KEY` (`core.llmServer.chat.backgroundRetentionHours`), `DEFAULT_HOURS` (24),
  `MAX_HOURS` (8760, a year).

## Why

0 means keep them for good. A blank or non-numeric entry reads as the default,
not as 0, so clearing the field never switches the clean-up off by accident.

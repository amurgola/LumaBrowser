# HubDigestWidget

`extensions/personal-hub/ui/widgets/HubDigestWidget.js`

The Dashboard's digest widget (`manifest.dashboard.widgets` id `digest`): a [HubWidgetBase](HubWidgetBase.md) frame titled "Digest" around [DigestView](DigestView.md), the assistant's latest quiet digest and earlier ones to read. Nothing to answer, no counts.

## Behaviour

- Loads through [AssistantTier](../AssistantTier.md): `isOn(host)` first; while it is off (false) the widget shows one [AssistantOffNote](AssistantOffNote.md) (`OFF_TEXT`: `The assistant is off. Its quiet digests are written here once it is on.`, with `Assistant settings` opening the settings panel on its Assistant pane) and nothing else. Otherwise `DigestService.list` on the everyday tier, painted by the view.
- `open(entry)`, the view's opener: a line about a task (`taskId`) opens [HubTaskDetail](HubTaskDetail.md) over the widget; a line about an item with its conversation (`threadId`) calls `openThread(threadId)`, which shows it where the user is signed in, and a refusal shows on the widget's error line. A line with neither is plain text (see DigestView).
- Reloads on `assistant.DigestDelivered`; while off, on any assistant event (it is running now); and on a save in the settings panel on the same page (`hub-assistant-changed`) or in any window (`assistant.SettingsSaved`), so turning the assistant on or off needs no restart.
- `dispose()` closes the detail and detaches.
- Drawn through its view (`MARKUP`): the head, the error line, the `.hub-body` DigestView draws in (hidden while off) and the off note as an [AssistantOffNote](AssistantOffNote.md) `TEMPLATE` row that exists only while off. `refresh()` resolves once both the widget's view and the DigestView show the load.

## Methods

- `static mount(root, host)` -> dispose function (the Dashboard widget contract).
- `open(entry)`.

## Host calls

`assistant` (`AssistantSettingsRepository.load`, `DigestService.list`), `getTask` and `addTaskMessage` through the detail, `openThread`.

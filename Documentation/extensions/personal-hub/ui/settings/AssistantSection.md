# AssistantSection

`extensions/personal-hub/ui/settings/AssistantSection.js`

The assistant's settings, one calm [HubSection](HubSection.md): turn the assistant on, its name, your name and the line every reply opens with (the disclosure), work hours per weekday and the time zone, the digest times (add, change, remove), how many held items a debrief shows, the three sounds (choose, hear with Play, or No sound) and Mute every sound, which paired devices get digests and break-ins, and what reaches the devices: "Deliver everything" (default: devices keep every notification and also get digests and break-ins) or "Let the Hub decide" (only digests and break-ins). Near the top, in `#ext-hub-asRepliesSlot`, the replies master switch "Let the assistant write to people for you" (`repliesEnabled`, off by default), its one home; it loads and saves with the rest of AssistantSettings.

Everything is saved together with "Save assistant settings". A problem (no assistant name, a debrief cap below one, a working day missing a time or ending before it starts, an unknown time zone) is named next to the button in plain words and nothing is saved; a refusal from the main process shows there too and stays until the next save. Only devices whose ticks changed are written.

It is the first section of [AssistantSettingsGroup](AssistantSettingsGroup.md), in Settings > Hub and in the Dashboard's settings panel, so it imports only files the Dashboard serves. The constructor option `onSaved` is called after a successful save (the group shows or hides what follows and tells the page).

## How it is drawn

One ResonantJs view, mounted by `bind` on the host `html()` returns (`#ext-hub-asSection`, [HubSettingsTemplates](HubSettingsTemplates.md)`.host`). Every control is bound two-way to the view's state (`enabled`, `repliesEnabled`, `assistantName`, `userName`, `disclosureLine`, `zone`, `debriefCap`, `muted`), and the lists are keyed rows: `days` (`data-day`, a worked tick and its two times, disabled while the day is not worked), `times` (`data-time-row`, the empty line `data-empty` when there is none), `sounds` (`data-cue`, the select filled with `res-options`, Play off for No sound), `devices` (`data-device`, the two ticks; the empty line says whether the devices could not be read or none is paired) and `delivery` (the two radios). Saving reads the state, not the page. Any edit inside the section clears the last `Saved.`. The element ids (`ext-hub-asEnabled`, `ext-hub-asSave`, `ext-hub-asSaved`, `ext-hub-asError` and the rest) are kept for the tests and the group.

## Door calls

`AssistantSettingsRepository.load`, `AssistantSettingsRepository.save`, `DevicePush.listDevices`, `DevicePush.setDevice`, through `tab.invoke('assistant', ...)` (on the Dashboard the panel sends the save and `DevicePush.setDevice` on the setup tier). Play uses the focus screen's [SoundPlayer](../focus/SoundPlayer.md) (constructor option `player` for tests).

## Methods

- `new AssistantSection(tab, { player, onSaved })`.
- `html()` (the view's host), `bind(container)` (mounts the view), `load()`.
- `static DEVICES_UNREAD`, `static DEVICES_NONE`: the two words the empty devices list can say.
- `isOn()`: whether the loaded settings have the assistant on.
- `showProblem(message)`: the message on the section's error line (the group's way to say the settings could not be read).
- `static problemWith(settings)`: the first problem in plain words, or an empty string.

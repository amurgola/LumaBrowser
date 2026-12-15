# AssistantTier

`extensions/personal-hub/ui/AssistantTier.js` (ES module)

The one place the Hub's views decide how to reach the focus assistant's door ([AssistantDoor](../assistant/AssistantDoor.md)), so a view never picks a tier itself. A setup name (one of `SETUP_NAMES`, the main-process door's setup tier: a settings save, a reply policy, the replies switch, reporters, checks, a profile import, source tags, a device) goes on the setup tier, `assistantSetup`; every other name on the everyday tier, `assistant`. Both answer the bare result or throw the refusal in plain words. Core refuses `assistantSetup` for a remote device ("Set up the Hub assistant on the host computer: it decides what is sent in your name."); the view shows that inline where the change was made.

It also answers whether the assistant is on, and carries the "the assistant's settings were saved" signal (on this page, and from any window through the Hub broadcast), so every assistant view goes live (or goes quiet) without a restart.

Listed in the manifest's `dashboard.assets`. Imports nothing.

## Statics

- `EVERYDAY` = `'assistant'`, `SETUP` = `'assistantSetup'`: the two Dashboard host methods.
- `SETUP_NAMES`: `AssistantSettingsRepository.save`, `ReplyService.savePolicy`, `ReplyService.setRepliesEnabled`, `ReporterRegistry.register`, `ReporterRegistry.revoke`, `CheckScheduler.save`, `CheckScheduler.remove`, `ProfileImporter.apply`, `SourceTagger.tag`, `SourceTagger.untag`, `DevicePush.setDevice` (kept equal to `AssistantDoor.SETUP` by a test).
- `SETTINGS_LOAD` = `'AssistantSettingsRepository.load'`, `CHANGED_EVENT` = `'hub-assistant-changed'`, `EVENT_PREFIX` = `'assistant.'`, `SETTINGS_SAVED_EVENT` = `'assistant.SettingsSaved'` (the main process's broadcast after every save, `{ enabled }`; see [AssistantRuntime](../assistant/AssistantRuntime.md)).

## Methods (static)

- `methodFor(name)`: `SETUP` for a setup name, else `EVERYDAY`.
- `call(host, name, args = [])`: `host.call(methodFor(name), name, args)`, the bare result.
- `envelope(host, name, args = [])`: the same call answered as `{ success: true, result }` or `{ success: false, error }`, for the settings sections ([HubSettingsPanel](widgets/HubSettingsPanel.md)`.invoke`).
- `isOn(host)`: reads the stored settings (`SETTINGS_LOAD`, which the door answers even while off): `true`, `false`, or `null` when there is no assistant to ask (the call fails or answers nothing). A `{ success, result }` envelope reads the same.
- `announce(doc)`: dispatches `CHANGED_EVENT` on the document ([AssistantSettingsGroup](settings/AssistantSettingsGroup.md) after a save).
- `onChanged(doc, callback, host = null)` -> detach: listens for it and, given the host, for `SETTINGS_SAVED_EVENT` on `host.onEvent` (a save in another window). The focus and work log pages, the board, the digest widget and the People page pass their host and read their on or off state again on either.
- `isSettingsSaved(event)`: whether a host event is `SETTINGS_SAVED_EVENT`.
- `isAssistantEvent(event)`: whether a host event is the assistant's (`assistant.<EventName>`); views that are off look again on one, since it means the assistant runs now.

## Why

The settings panel and the views share the Dashboard page, so the page-wide event covers the common case at once; a save anywhere else (Settings > Hub in the main window, another Dashboard) reaches every window as `assistant.SettingsSaved`, which `onChanged` treats the same way.

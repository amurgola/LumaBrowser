# AutomationServerSettingsTab

`extensions/ui-kit/ui/AutomationServerSettingsTab.js`

Base of the settings tab of an automation server extension: one
[ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) over the tab's markup. The CDP and Selenium
tabs extend it. Changes save automatically.

## A subclass

- sets `EXTENSION_ID`, `LABEL`, `SERVER_NOUN`, `ID_PREFIX`, `DEFAULT_PORT` and `SETTINGS_HTML`, built with
  `AutomationServerSettingsTab.markup({ ids, defaultPort, clients, hostHelp, portHelp, moreFields, fallbackHelp, checks })`
  and, for its own fields, `AutomationServerSettingsTab.field({ id, name, label, placeholder, help })`;
- implements `_endpointText(status)`;
- for its own fields, `_moreValues(settings)` (the view's variables) and `_morePatch(state)` (the saved patch).

## Methods

- `activate(context)`: starts over, registers the `settings-tab` slot (refreshing when the tab opens), mounts the view
  and reads the status over `context.ipcBridge`.
- `deactivate()`: drops the view, so a later save or refresh does nothing.

## Behaviour

Start and Stop disable themselves and show `Starting` / `Stopping` until the server answered. The state line reads
`<noun>: running|stopped|unavailable`. While running, the line below shows the address; when stopped after a failed
start, `Could not start: <error>`. Text fields save 500 ms after typing stops and at once on change, checkboxes on
change. Each save sends the full patch and flashes the [SavedBadge](SavedBadge.md) after the state line. Fallback
defaults off, both retries default on.

## IPC

`ext.<id>.status`, `.start`, `.stop`, `.settings.set(patch)`, answered by
[AutomationServerExtension](../../../core/shell/automation/AutomationServerExtension.md).

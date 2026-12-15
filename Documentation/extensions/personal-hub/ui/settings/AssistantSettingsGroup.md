# AssistantSettingsGroup

`extensions/personal-hub/ui/settings/AssistantSettingsGroup.js` (ES module)

The focus assistant's settings as one [HubSection](HubSection.md), in Settings > Hub ([HubSettingsTab](../HubSettingsTab.md), after People) and as the Assistant pane of the Dashboard's settings panel ([HubSettingsPanel](../widgets/HubSettingsPanel.md)). Its own [AssistantSection](AssistantSection.md) comes first, with the switch that turns the assistant on; the sections that only matter while it is on follow under a divider in `#ext-hub-asMore`, hidden and not loaded while it is off. The caller names those sections: Settings > Hub passes [RulingsSection](RulingsSection.md) and [SignalSourcesSection](SignalSourcesSection.md), the panel only RulingsSection (the machine-signal section needs files the Dashboard does not serve).

## Behaviour

- `load()`: loads the assistant's settings, then shows the rest and loads each (one failing reports on the tab's notice line and never blocks the others) or hides it. When the settings cannot be read (no assistant to reach), the reason shows on the section's own error line (`The assistant's settings could not be read: <reason>`), not on the notice line every pane shares, and the rest stays hidden.
- A successful save in the assistant's section redraws the rest at once (shown and loaded when it was just turned on, hidden when turned off) and dispatches `hub-assistant-changed` on the document ([AssistantTier](../AssistantTier.md)`.announce`), so the assistant views on the same page go live without a restart.

## How it is drawn

The group is a ResonantJs view of its own on `#ext-hub-asGroup`: its markup holds the assistant section's host and, inside `#ext-hub-asMore` (hidden while `on` is false), a divider and each following section's host. Each host is marked `res-scope`, so the group's view never binds what a section draws; each section mounts its own view on its host.

## Methods

- `new AssistantSettingsGroup(tab, { more = [], player = null })`: `more` is the list of section classes shown under it while on; `player` is passed to AssistantSection (tests).
- `html()`, `bind(container)`, `unbind()`, `load()`.

Listed in the manifest's `dashboard.assets`.

# renderer.js

`extensions/roleplay-mode/renderer.js`

Roleplay Mode's settings-page renderer. Since 2026-12-13 a module entry of a few
lines (the shell loads it as a module script; an installed add-on's copy loads
from its file URL under the add-on import map): it creates one
[RoleplaySettingsTab](ui/RoleplaySettingsTab.md) and sets
`window.__ext_roleplay_mode = { activate(context) }` (no `deactivate`, as in
legacy).

## What it does

`activate` hands the context to the settings tab, which binds the manifest's
`settings.html` (in `context.containers.settingsContainer`) as a ResonantJs
view: `#ext-rp-labEnabled` (`res="labEnabled"`) is loaded from
`ext.roleplay-mode.getLabFlag` (`{ enabled }`) and saved with
`ext.roleplay-mode.setLabFlag(checked)`; `#ext-rp-labNote`
(`res-display="labEnabled"`) shows while it is on. The flag is read again
whenever the tab opens (`slotManager.setCallback('settings-tab',
'roleplay-mode', 'onActivate', ...)`).

## Globals

Writes `window.__ext_roleplay_mode`.

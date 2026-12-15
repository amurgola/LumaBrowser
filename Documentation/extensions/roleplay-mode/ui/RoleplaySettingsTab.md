# RoleplaySettingsTab

`extensions/roleplay-mode/ui/RoleplaySettingsTab.js`

Roleplay Mode's settings page (`settings.html`, Settings > Extensions > Roleplay Mode > Configure): the "Enable
Roleplay Lab" checkbox, read from and saved to the `ext.roleplay-mode.getLabFlag` / `setLabFlag` IPC channels, and
the note shown while it is on. A ResonantJs view over the page's own markup (`#ext-rp-settings`), created by the
[renderer](../renderer.md) entry. Not a chat-page file, so it is not in the manifest's `chatUi.assets`.

## Members

- `activate(context)`: takes `ipcBridge` and `containers.settingsContainer`, asks the slot manager to re-read the
  flag whenever the tab opens, binds the view and loads the flag. A failed read leaves the box unchecked.
- State `labEnabled` (the checkbox's `res`, the note's `res-display`); handler `toggleLab` saves the new value, then
  shows it.
- `EXTENSION_ID`, `SECTION_ID`, `GET_CHANNEL`, `SET_CHANNEL`.

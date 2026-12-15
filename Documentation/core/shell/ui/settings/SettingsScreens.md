# SettingsScreens

`core/shell/ui/settings/SettingsScreens.js` (ES module)

Wires the Settings Extensions and About tabs together once Settings exists: tabs, list, row, configuration, file actions, the "+" add menu, Browse Extensions, Chrome extensions, About and License, and the pages extensions register (hidden under Extensions, or as a top-level tab of their own).

## Methods

- `new SettingsScreens({ meta, settingsEntries, host, hooks })`, `init()`,
  `switchTab(tabName)`, `refreshListIfVisible()`, `loadTelemetry()`.
- `registerPage(extensionId, content, config)`: `config.placement === 'tab'`
  gives the page a top-level tab named `config.tabId` (else `ext-<id>`) through
  [SettingsTabs](SettingsTabs.md)`.addExtensionTab` and mounts it visibly
  there (a re-register replaces the page); anything else, or no tab strip,
  mounts it hidden under Extensions for Configure. Switching to an extension's
  tab runs its `onActivate`.
- `unregisterPage(extensionId)`: the page and, when it owned one, the tab.
- `switchSubtab(parent, subtab)`: `parent` is `'extensions'` or `'about'`.
- `showExtension(extensionId)` (async): Settings > Extensions on that extension's page
  (its registered page, or the default info view); false before `init()`. The page
  goes in after the extensions list load that the tab switch starts has drawn: shown at
  once, that list replaced the page a moment later (fixed 2026-11-18). Both
  serve the search palette's deep links.
- `tabOf(extensionId)`: the tab name an extension's page owns, or null.
- Settings has no footer (everything autosaves). New Extension and Install from
  .zip sit in the [ExtensionAddMenu](ExtensionAddMenu.md) mounted on the
  subtab strip's `addMenuHost`.
- Subtabs load lazily: the list for Extensions and Inactive, the
  [AddonsBrowser](AddonsBrowser.md) for Browse Extensions, the Chrome panel,
  About (only when `window.electronAPI.getLicenses` exists), License.
- The list and the configuration screen are two views in the Extensions pane
  (`panes.extensionsList`, `panes.extensionConfig`); showing one hides the
  other, so the list is no longer redrawn over a configuration page. The
  active count from the list goes to `SettingsTabs.setActiveCount`.

## Globals

Reads `window.electronAPI`.

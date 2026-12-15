# SitePermissionsPanel

`ui/shell/settings/security/SitePermissionsPanel.js`

Remembered per-origin answers (camera and microphone when either is set; pop-ups, notifications and "Local AI model", the web Prompt API's `localModel` kind, when set) with Clear and Clear all; re-read when Settings opens and when the Privacy & permissions tab is clicked.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `#gsSecSitePerms` in `index.html`: a `sitePerms` object on the pane's `.gs-body` whose `rows` are a nested list in `#gsSitePermList` (nested so the first `.gs-ide-row` keeps its `:first-child` look), each a `sitePermRow` (origin, one `.gs-ide-state` per answer, a table `SettingsListTemplates.button` Clear). The empty line and Clear all's disabled state follow `sitePerms.rows.length`.

## Methods

- `install()`, `refresh()`.
- `answerLabel(v)`, `statesOf(row)`, `row(r)` (static); `KINDS` the kinds and labels shown.

## Globals

Reads `window.electronAPI.sitePermissions`.

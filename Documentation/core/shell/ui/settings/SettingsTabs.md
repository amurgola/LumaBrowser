# SettingsTabs

`core/shell/ui/settings/SettingsTabs.js` (ES module)

The Settings modal's tabs, drawn through ResonantJs. One view (the frame) is mounted without markup on the page's
`.settings-content`: it marks the active tab and section (`currentTab`), draws the nav entries after the page's
static tabs as rows (the tabs extensions ask for, Manage extensions, a `.settings-nav-gap`, About) and the sections
those extension tabs own, and switches the About subtabs (`aboutSubtab`). The Extensions section (its four
subtabs, the active-count badge and the host for the "+" add menu) is a second view on the page's static
`#extensionsSettings`.

## What is in index.html and what is a row

- **Static, bound in index.html:** the seven tabs of `STATIC_TABS` (`general`, `privacy`, `passwords`,
  `aiproviders`, `integrations`, `apimcp`, `sharing`), each with `res-style="currentTab === '<tab>' ? 'active' :
  ''"` and `res-onclick="res.open<Tab>"` (`_tabHandlerName`); their `#<tab>Settings` sections with the same
  `res-style`; `#aboutSettings` with its subtab buttons and panes (bound to `aboutSubtab`, handlers `showAbout`,
  `showLicense`). A new static tab needs its id in `STATIC_TABS`.
- **Rows of the frame:** `.settings-nav-more` (`res="navTabs"`, template `settingsNavTab` or `settingsNavTab:gap`
  by `kind`; rows `{ key, kind, id, label, extension }`, `data-extension-tab="1"` on an extension's tab) and
  `.settings-ext-sections` (`res="extensionSections"`, template `settingsSection`; rows `{ key, name, sectionId }`,
  each a `res-scope` section the extension's page is put into). Both lists are `display: contents`
  (settings-modal.css), so the tabs stay items of the nav's column and the sections children of `.settings-main`.
- **The Extensions section** is static (`#extensionsSettings`, `res-scope`, `res-style="open ? 'active' : ''"`)
  and drawn by its own view from `EXTENSIONS_MARKUP` (subtab buttons with `data-subtab`, the badge
  `#extActiveCountBadge` on the first, the subpanes, each body a `res-scope` host for its pane's own view).
  `switchTab` sets its `open`. It is not a row because a view mounted on a row of another view does not apply its
  own `res-style` (gap reported 2026-12-14).

Ids kept for the palette catalogs and the tests: every `data-tab`, `#<tab>Settings`, the `PANE_IDS` subpanes,
`#extensionsSettingsBody` and the other pane bodies, `#extAddMenuHost`, `#aboutSubtabs`.

## Methods

- `new SettingsTabs({ onTab(tabName), onSubtab(subtab) })`.
- `init()` mounts both views and returns `{ extensions, extensionsList, extensionConfig, inactive, browse, chrome,
  license, addMenuHost }`: the pane bodies (`#extensionsSettingsBody` with its `.ext-list-host` and
  `.ext-config-host`, `#inactiveExtensionsSettingsBody`, `#browseExtensionsSettingsBody`,
  `#chromeExtensionsSettingsBody`, `#aboutPrivacyBody`) and the `#extAddMenuHost` at the end of the Extensions
  subtab strip for [ExtensionAddMenu](ExtensionAddMenu.md); null without `.settings-content`, `.settings-tabs` or
  `#extensionsSettings`.
- `switchTab(tabName)`: sets `currentTab` (the tab and `#<tab>Settings` turn active) and the Extensions section's
  `open`, calls `onTab`, then restores the last subtab of Extensions or About.
- `switchSubtab(parent, subtab)`: `'extensions'` (`extensions`, `inactiveExtensions`, `browseExtensions`,
  `chromeExtensions`) or `'about'` (`about`, `license`).
- `setActiveCount(n)` writes the badge.
- `hasStrip()`, `hasTab(tabName)` (a static tab or a row).
- `addExtensionTab(tabName, label)`: a tab an extension owns, inserted before Manage extensions (so it reads as a
  feature, not an add-on) with its own `#<tabName>Settings` section; returns the section (the existing one when the
  tab is already there; null without the tabs).
- `removeExtensionTab(tabName)`: drops the tab's rows; an active tab falls back to General.

## Globals

None. Expects the page's `.settings-content` with `.settings-tabs`, the two lists, the bound static tabs and
sections, `#extensionsSettings`, `#aboutSettings` and `#aboutPrivacyBody`.

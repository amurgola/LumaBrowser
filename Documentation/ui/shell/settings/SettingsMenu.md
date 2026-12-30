# SettingsMenu

`ui/shell/settings/SettingsMenu.js`

The gear dropdown in the overlay (its own 'settings-menu' mode, so window blur never drops a click): new tab, history, bookmarks, downloads (opens the downloads page, `luma://downloads`), files (opens a files tab, `luma://files`), passwords (Settings > Passwords), find, print, zoom, clearing data, Settings, Extensions, About, Exit.

## Outside Resonant

`items()` is data only; [PopupMenu](../overlay/PopupMenu.md) turns it into a `menu` surface ([MenuSurface](../overlay/MenuSurface.md)) that the overlay page draws with its own ResonantJs templates. The gear's `aria-expanded` is set on `#settingsBtn` in the toolbar, which no view of this folder hosts.

## Methods

- `install()`, `show()`, `items()`, `open`.

## Globals

Reads `window.tabAPI.print`, `window.tabAPI.openFilesPage`, `window.windowAPI.close`.

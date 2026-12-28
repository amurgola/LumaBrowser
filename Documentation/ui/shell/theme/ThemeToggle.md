# ThemeToggle

`ui/shell/theme/ThemeToggle.js`

The theme button at the right end of the window's bottom rail (`#themeToggle` in `index.html`, after the minimised
modals): one click switches the app between its dark and light themes.

The theme is the browser's dark mode preference
([BrowserDataPreferences](../../../core/browser-data/BrowserDataPreferences.md)). Main applies it to Electron's
`nativeTheme`, and every document of the app hears it as `prefers-color-scheme`, which is what `tokens.css` keys the
light values on (see [DesignSystem](../../DesignSystem.md), Themes). The button therefore keeps no copy of the choice:
it reads the page's own colour scheme, and is right however the theme was changed (here, from Settings > General >
Dark theme, from another window).

- The icon and the label say where a click leads: a sun and "Switch to light theme" on the dark theme, a moon and
  "Switch to dark theme" on the light one. The two icons are in the markup and CSS shows the one for the scheme; the
  label (`aria-label` and `title`) is bound.
- A click calls `browserSettingsAPI.setDarkMode(<the page is light now>)`. Nothing is drawn on the click: the page
  hears the new scheme from main, repaints from the tokens, and the button follows. A save that fails leaves the
  theme, and so the button, as they were.
- Its hover label is the app's own, standing over the button: [ShellApp](../app/ShellApp.md) gives the button a
  [ToolbarTips](../nav/ToolbarTips.md) with `above` set (field `themeTips`).

## Methods

- `new ThemeToggle({ doc?, win?, api? })`: `api` is `window.browserSettingsAPI`.
- `install()`: wires the click and the scheme's `change`, and draws the label. Does nothing on a page without the
  button or without `matchMedia`.
- `toggle()`: asks main for the other theme.
- `light`: the page is drawn in the light theme now. `button`: the element, or null.
- `ThemeToggle.label(light)`, `ThemeToggle.LIGHT_QUERY` (`(prefers-color-scheme: light)`, also read by
  [BrowserDataSettings](../settings/BrowserDataSettings.md) to keep its switch in step).

## Styles

`.theme-toggle*` in `ui/shell/css/notification-dock.css`: a 24 x 20 ghost icon button with a 14px icon, on tokens only.

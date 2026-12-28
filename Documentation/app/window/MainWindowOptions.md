# MainWindowOptions

`app/window/MainWindowOptions.js`

The main BrowserWindow options.

## Methods

- `MainWindowOptions.build({ platform, startHidden, iconPath, preloadPath, dark })`:
  1400 x 900, `show: !startHidden`, `autoHideMenuBar`, the background of the
  theme the window opens in (`dark`, default true; see [WindowTheme](WindowTheme.md)),
  and web preferences `{ nodeIntegration: false, contextIsolation: true, preload, zoomFactor: 1.0 }`
  on every platform, plus `titleBar(platform, dark)`.
- `MainWindowOptions.titleBar(platform, dark)`: macOS `hiddenInset` with traffic
  lights at (12, 14); Linux frameless, `hidden`, transparent (`#00000000`) and
  no overlay (Electron painted a second set of buttons with one, and the
  rounded corners come from CSS); Windows frameless with a `titleBarOverlay`.
- `MainWindowOptions.palette(dark)`: `{ background, symbol }` from `PALETTES`:
  dark `#0b1220` / `#8a95ad`, light `#eef1f6` / `#4c5870`. These are `--bg-root`
  and `--text-secondary` of each theme in `tokens.css`; a test keeps them equal.
- `MainWindowOptions.titleBarOverlay(dark)`: `{ color, symbolColor, height: 40 }`
  for Windows, also what [WindowTheme](WindowTheme.md) repaints with.

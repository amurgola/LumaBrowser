# WindowTheme

`app/window/WindowTheme.js`

Keeps a shell window on the app theme. The page inside a window follows the theme by itself (`tokens.css` is keyed on
`prefers-color-scheme`, which Electron's `nativeTheme` drives); this class covers what belongs to the window: the
fill it is built with and, on Windows, the tint of the caption buttons the system draws over the title bar.

## Methods

- `WindowTheme.isDark(nativeTheme)`: `nativeTheme.shouldUseDarkColors`, and dark for a process with no theme (a
  test). [MainWindow](MainWindow.md) and [TabWindows](TabWindows.md) pass it to
  [MainWindowOptions](MainWindowOptions.md)`.build` as `dark`. By then the stored preference is already applied:
  [BrowserDataIpcHandlers](../../core/browser-data/BrowserDataIpcHandlers.md) registers its ready callback before the
  ready phase that creates the window.
- `WindowTheme.attach(win, { nativeTheme, platform })`: repaints on every `updated` of `nativeTheme`; the listener
  leaves when the window is `closed`.
- `WindowTheme.paint(win, { platform, dark })`: `setBackgroundColor` with the theme's `--bg-root`, plus
  `setTitleBarOverlay` on Windows. Nothing on Linux, where the window is transparent and CSS draws its surface, and
  nothing for a destroyed window.

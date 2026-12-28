const MainWindowOptions = require('./MainWindowOptions');

class WindowTheme {
  static isDark(nativeTheme) {
    return !nativeTheme || nativeTheme.shouldUseDarkColors !== false;
  }

  static attach(win, { nativeTheme, platform = process.platform }) {
    if (!nativeTheme || typeof nativeTheme.on !== 'function') return;
    const repaint = () => WindowTheme.paint(win, { platform, dark: WindowTheme.isDark(nativeTheme) });
    nativeTheme.on('updated', repaint);
    win.once('closed', () => nativeTheme.removeListener('updated', repaint));
  }

  static paint(win, { platform = process.platform, dark }) {
    if (platform === 'linux' || !win || win.isDestroyed()) return;
    win.setBackgroundColor(MainWindowOptions.palette(dark).background);
    if (platform === 'win32') win.setTitleBarOverlay(MainWindowOptions.titleBarOverlay(dark));
  }
}

module.exports = WindowTheme;

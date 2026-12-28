class MainWindowOptions {
  static WIDTH = 1400;
  static HEIGHT = 900;
  static PALETTES = {
    dark: { background: '#0b1220', symbol: '#8a95ad' },
    light: { background: '#eef1f6', symbol: '#4c5870' },
  };
  static TITLE_BAR_HEIGHT = 40;

  static build({ platform = process.platform, startHidden = false, iconPath, preloadPath, dark = true }) {
    const options = {
      width: MainWindowOptions.WIDTH,
      height: MainWindowOptions.HEIGHT,
      show: !startHidden,
      autoHideMenuBar: true,
      backgroundColor: MainWindowOptions.palette(dark).background,
      icon: iconPath,
      webPreferences: { nodeIntegration: false, contextIsolation: true, preload: preloadPath, zoomFactor: 1.0 },
    };
    return Object.assign(options, MainWindowOptions.titleBar(platform, dark));
  }

  static palette(dark) {
    return dark ? MainWindowOptions.PALETTES.dark : MainWindowOptions.PALETTES.light;
  }

  static titleBarOverlay(dark) {
    const { background, symbol } = MainWindowOptions.palette(dark);
    return { color: background, symbolColor: symbol, height: MainWindowOptions.TITLE_BAR_HEIGHT };
  }

  static titleBar(platform, dark = true) {
    if (platform === 'darwin') return { titleBarStyle: 'hiddenInset', trafficLightPosition: { x: 12, y: 14 } };
    if (platform === 'linux') return { frame: false, titleBarStyle: 'hidden', transparent: true, backgroundColor: '#00000000' };
    return { frame: false, titleBarStyle: 'hidden', titleBarOverlay: MainWindowOptions.titleBarOverlay(dark) };
  }
}

module.exports = MainWindowOptions;

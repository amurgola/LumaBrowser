class BackgroundWindows {
  static ENV_FLAG = 'LUMA_BACKGROUND_WINDOWS';

  static MARGIN = 40;

  static enabled(env = process.env) {
    return Boolean(env) && env[BackgroundWindows.ENV_FLAG] === '1';
  }

  static install(electron, env = process.env, { proc = process, log = console } = {}) {
    if (!BackgroundWindows.enabled(env)) return false;
    BackgroundWindows._exitInsteadOfErrorBox(electron, proc, log);
    BackgroundWindows._showWithoutActivating(electron);
    electron.app.on('browser-window-created', (_event, win) => BackgroundWindows._moveOffPrimary(win, electron.screen));
    return true;
  }

  static placement(displays, primaryId) {
    const other = (displays || []).find((display) => display.id !== primaryId);
    if (!other) return null;
    const area = other.workArea || other.bounds;
    return { x: area.x + BackgroundWindows.MARGIN, y: area.y + BackgroundWindows.MARGIN };
  }

  static _exitInsteadOfErrorBox(electron, proc, log) {
    proc.on('uncaughtException', (error) => {
      log.error('[background] uncaught main-process error:', (error && error.stack) || error);
      proc.exit(1);
    });
    if (electron.dialog) {
      electron.dialog.showErrorBox = (title, content) => log.error(`[background] error box suppressed: ${title}: ${content}`);
    }
  }

  static _showWithoutActivating(electron) {
    for (const WindowClass of [electron.BaseWindow, electron.BrowserWindow]) {
      if (!WindowClass || !WindowClass.prototype) continue;
      WindowClass.prototype.show = function showInBackground() { return this.showInactive(); };
      WindowClass.prototype.focus = function focusInBackground() {};
    }
  }

  static _moveOffPrimary(win, screen) {
    try {
      const spot = BackgroundWindows.placement(screen.getAllDisplays(), screen.getPrimaryDisplay().id);
      if (spot) win.setPosition(spot.x, spot.y);
    } catch (_) {}
  }
}

module.exports = BackgroundWindows;

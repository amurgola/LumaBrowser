class MouseNavigation {
  static COMMAND_STEPS = { 'browser-backward': 'goBack', 'browser-forward': 'goForward' };
  static BUTTON_STEPS = { back: 'goBack', forward: 'goForward' };
  static SWIPE_STEPS = { left: 'goBack', right: 'goForward' };
  static ARRIVAL_MS = 50;

  static attach(win, { getTabs, platform }) {
    return new MouseNavigation(win, { getTabs, platform }).listen();
  }

  constructor(win, { getTabs, platform }) {
    this._window = win;
    this._getTabs = getTabs;
    this._platform = platform;
  }

  listen() {
    this._window.webContents.on('before-mouse-event', (_event, mouse) => this._onChromeMouse(mouse));
    this._window.on('app-command', (_event, command) => this._onAppCommand(MouseNavigation.COMMAND_STEPS[command]));
    this._window.on('swipe', (_event, direction) => this._step(MouseNavigation.SWIPE_STEPS[direction]));
    return this;
  }

  _onChromeMouse(mouse) {
    if (mouse.type === 'mouseUp') this._step(MouseNavigation.BUTTON_STEPS[mouse.button]);
  }

  _onAppCommand(step) {
    if (!step) return;
    if (this._platform !== 'linux') this._step(step);
    else this._whenNoDocumentIsPressed(() => this._step(step));
  }

  _whenNoDocumentIsPressed(act) {
    const documents = this._documents();
    let pressed = false;
    const onMouse = (_event, mouse) => { if (mouse.type === 'mouseDown') pressed = true; };
    for (const webContents of documents) webContents.on('before-mouse-event', onMouse);
    setTimeout(() => {
      for (const webContents of documents) webContents.removeListener('before-mouse-event', onMouse);
      if (!pressed && !this._window.isDestroyed()) act();
    }, MouseNavigation.ARRIVAL_MS);
  }

  _documents() {
    const overlaid = this._window.contentView.children.map((view) => view.webContents);
    return [this._window.webContents, ...overlaid].filter(Boolean);
  }

  _step(step) {
    const tabs = this._getTabs();
    if (!step || !tabs) return;
    const entry = tabs.getEntry(tabs.activeTabIdIn(tabs.windowIdForSender(this._window.webContents)));
    if (!entry || !entry.view.getVisible()) return;
    if (step === 'goBack' ? entry.canGoBack : entry.canGoForward) tabs.chromeNavigation(step, entry.id);
  }
}

module.exports = MouseNavigation;

class TabAcceleratorActions {
  static ZOOM_STEP = 0.1;

  constructor(tabs) {
    this._tabs = tabs;
  }

  perform(entry, action) {
    const run = this._actions()[action];
    if (run) run(entry.id);
  }

  _actions() {
    const tabs = this._tabs;
    return {
      reload: (id) => tabs.reload(id),
      'hard-reload': (id) => tabs.reload(id, { ignoreCache: true }),
      back: (id) => tabs.goBack(id),
      forward: (id) => tabs.goForward(id),
      stop: (id) => tabs.stop(id),
      'zoom-in': (id) => tabs.zoomBy(id, TabAcceleratorActions.ZOOM_STEP),
      'zoom-out': (id) => tabs.zoomBy(id, -TabAcceleratorActions.ZOOM_STEP),
      'zoom-reset': (id) => tabs.setZoom(id, 1),
      devtools: (id) => tabs.toggleDevTools(id),
      print: (id) => tabs.print(id),
      fullscreen: (id) => tabs.toggleWindowFullscreen(id),
      'view-source': (id) => tabs.runPageCommand(id, 'view-source'),
      'save-page': (id) => tabs.runPageCommand(id, 'save-page'),
      'copy-address': (id) => tabs.runPageCommand(id, 'copy-address'),
    };
  }
}

module.exports = TabAcceleratorActions;

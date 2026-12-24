export default class ModelBrowserWindows {
  constructor(make) {
    this._make = make;
    this._windows = new Set();
  }

  get count() {
    return this._windows.size;
  }

  isOpen() {
    return [...this._windows].some((window) => window.isOpen() && !window.minimized);
  }

  open(options) {
    const window = this._make((closed) => this._forget(closed));
    this._windows.add(window);
    window.open(options);
    return window;
  }

  _forget(window) {
    if (this._windows.delete(window)) window.dispose();
  }
}

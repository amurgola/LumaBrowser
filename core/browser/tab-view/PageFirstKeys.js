const ViewSource = require('../ViewSource');

class PageFirstKeys {
  static ACTIONS = new Set(['view-source', 'save-page', 'copy-address']);
  static ANSWER_MS = 3000;
  static VIEWER_FRAME = /^chrome-extension:/i;

  constructor({ now = () => Date.now() } = {}) {
    this._now = now;
    this._pressed = new WeakMap();
  }

  leaveToPage(entry, action, input) {
    if (!PageFirstKeys.ACTIONS.has(action)) return false;
    if (input.isAutoRepeat || entry.isInternal()) return true;
    if (!PageFirstKeys._pageReports(entry)) return false;
    this._pressed.set(entry, { action, at: this._now() });
    return true;
  }

  takeUnclaimed(entry) {
    const press = this._pressed.get(entry);
    this._pressed.delete(entry);
    return press && this._now() - press.at <= PageFirstKeys.ANSWER_MS ? press.action : null;
  }

  static _pageReports(entry) {
    if (ViewSource.isAddress(entry.url)) return false;
    const focused = entry.webContents.focusedFrame;
    return !(focused && PageFirstKeys.VIEWER_FRAME.test(focused.url || ''));
  }
}

module.exports = PageFirstKeys;

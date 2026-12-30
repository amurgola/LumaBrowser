const FilesPage = require('./FilesPage');

class FilesPageViewers {
  static EVENT_CHANNEL = 'core.files.event';
  static NO_WINDOW = 'No browser window is open.';

  constructor({ getTabViewManager, watch }) {
    this._tvm = getTabViewManager || (() => null);
    this._watch = watch;
    this._searches = new Map();
    this._known = new Set();
  }

  isPage(sender) {
    try { return !!sender && !sender.isDestroyed() && FilesPage.isFiles(sender.getURL()); } catch (_) { return false; }
  }

  openTab({ path = null, select = null, windowId = undefined, activate = true } = {}) {
    const tvm = this._tvm();
    if (!tvm) return { success: false, error: FilesPageViewers.NO_WINDOW };
    const tab = tvm.createTab(FilesPage.url({ path, select }), { windowId, activate, title: FilesPage.TITLE });
    return { success: true, tab };
  }

  windowIdOf(sender) {
    const tvm = this._tvm();
    if (!tvm) return undefined;
    const windowId = tvm.windowIdOfTab(tvm.findTabIdByWebContents(sender));
    return windowId == null ? undefined : windowId;
  }

  follow(sender, dir) {
    this._tidyAfter(sender);
    this._watch.start(sender.id, dir, (changed) => this._send(sender, { type: 'changed', path: changed }));
  }

  beginSearch(sender) {
    this._tidyAfter(sender);
    const number = (this._searches.get(sender.id) || 0) + 1;
    this._searches.set(sender.id, number);
    return () => this._searches.get(sender.id) !== number;
  }

  _send(sender, event) {
    if (this.isPage(sender)) sender.send(FilesPageViewers.EVENT_CHANNEL, event);
    else this._watch.stop(sender.id);
  }

  _tidyAfter(sender) {
    if (this._known.has(sender.id)) return;
    this._known.add(sender.id);
    sender.once('destroyed', () => {
      this._known.delete(sender.id);
      this._searches.delete(sender.id);
      this._watch.stop(sender.id);
    });
  }
}

module.exports = FilesPageViewers;

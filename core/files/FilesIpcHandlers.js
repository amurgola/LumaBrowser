const { ipcMain } = require('electron');

class FilesIpcHandlers {
  constructor({ service, viewers, opener, settings, openTerminal, getTabViewManager, ipc = ipcMain }) {
    this._service = service;
    this._viewers = viewers;
    this._opener = opener;
    this._settings = settings;
    this._openTerminal = openTerminal;
    this._tvm = getTabViewManager || (() => null);
    this._ipc = ipc;
  }

  register() {
    this._fromPage('core.files.start', () => this._start());
    this._fromPage('core.files.list', (event, p) => this._list(event.sender, p));
    this._fromPage('core.files.find', (event, p) => this._find(event.sender, p));
    this._fromPage('core.files.preview', (_event, p) => this._service.preview(p.path));
    this._fromPage('core.files.open', (event, p) => this._opener.open(p.path, { how: p.how, windowId: this._viewers.windowIdOf(event.sender) }));
    this._fromPage('core.files.reveal', (_event, p) => this._opener.reveal(p.path));
    this._fromPage('core.files.copyPath', (_event, p) => this._opener.copyPath(p.path));
    this._fromPage('core.files.createFolder', (_event, p) => this._service.createFolder(p.parent, p.name));
    this._fromPage('core.files.rename', (_event, p) => this._service.rename(p.path, p.name));
    this._fromPage('core.files.trash', (_event, p) => this._service.trash(p.path));
    this._fromPage('core.files.openTerminal', (event, p) => this._openTerminal({ cwd: p.path, windowId: this._viewers.windowIdOf(event.sender) }));
    this._fromPage('core.files.setView', (_event, p) => this._settings.update({ showHidden: p.showHidden, sort: p.sort }));
    this._fromChrome('core.files.openPage', (event, p) => this._viewers.openTab({ path: p.path, windowId: this._tvm().windowIdForSender(event.sender) }));
    this._fromChrome('core.files.settings', () => this._settings.view());
    this._fromChrome('core.files.setSettings', (_event, p) => this._settings.update({ agentAccess: p.agentAccess }));
  }

  async _start() {
    return { ...await this._service.places(), view: this._settings.view() };
  }

  async _list(sender, { path, base }) {
    const listed = await this._service.list(path, { base });
    if (listed.success) this._viewers.follow(sender, listed.path);
    return listed;
  }

  _find(sender, { root, query, hidden }) {
    return this._service.find({ root, query, hidden: hidden === true, isCancelled: this._viewers.beginSearch(sender) });
  }

  _fromPage(channel, fn) {
    this._ipc.handle(channel, (event, payload) => (this._viewers.isPage(event && event.sender) ? fn(event, payload || {}) : null));
  }

  _fromChrome(channel, fn) {
    this._ipc.handle(channel, (event, payload) => {
      const tvm = this._tvm();
      if (!tvm || typeof tvm.isChromeSender !== 'function' || !tvm.isChromeSender(event && event.sender)) return null;
      return fn(event, payload || {});
    });
  }
}

module.exports = FilesIpcHandlers;

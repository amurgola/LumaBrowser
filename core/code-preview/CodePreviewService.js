const PreviewServer = require('./PreviewServer');
const PreviewSource = require('./PreviewSource');
const PreviewPageEvents = require('./PreviewPageEvents');

class CodePreviewService {
  static EVENT_CHANNEL = 'code-preview:event';
  static NO_FOLDER = 'This conversation has no code folder.';
  static NOT_THE_SURFACE = 'Only the Code surface can open a preview.';
  static WEB_ADDRESS = /^https?:\/\//i;

  constructor({ getTabViewManager, getPreviewManager, resolveRoot, createServer = (root) => new PreviewServer(root) }) {
    this._getTabViewManager = getTabViewManager;
    this._getPreviewManager = getPreviewManager;
    this._resolveRoot = resolveRoot;
    this._createServer = createServer;
    this._session = null;
    this._watchingTabs = false;
  }

  async open(sender, { conversationId, path = '', url = '' } = {}) {
    const hostTabId = this._hostTabOf(sender);
    const root = this._rootOf(conversationId);
    const session = await this._sessionFor(root, hostTabId);
    const address = CodePreviewService._addressOf(session.origin, path, url);
    this._showInTab(session, address);
    this._park(session);
    return { url: address, origin: session.origin, tabId: session.tabId };
  }

  reload(sender) {
    const session = this._sessionOf(sender);
    if (session) this._getTabViewManager().reload(session.tabId, { ignoreCache: true });
    return { reloaded: !!session };
  }

  toggleDevTools(sender) {
    const session = this._sessionOf(sender);
    if (session) this._getTabViewManager().toggleDevTools(session.tabId);
    return { toggled: !!session };
  }

  close(sender) {
    const session = this._sessionOf(sender);
    if (session) this._getTabViewManager().closeTab(session.tabId);
    return { closed: !!session };
  }

  _hostTabOf(sender) {
    const tabs = this._getTabViewManager();
    const id = CodePreviewService._tabIdOf(tabs, sender);
    const entry = id == null ? null : tabs.getEntry(id);
    if (!entry || !entry.isInternal()) throw new Error(CodePreviewService.NOT_THE_SURFACE);
    return id;
  }

  _rootOf(conversationId) {
    const info = conversationId ? this._resolveRoot(conversationId) : null;
    if (!info) throw new Error(CodePreviewService.NO_FOLDER);
    return info.root;
  }

  async _sessionFor(root, hostTabId) {
    const current = this._session;
    if (current && current.root === root && current.hostTabId === hostTabId) return current;
    if (current) this._getTabViewManager().closeTab(current.tabId);
    const server = this._createServer(root);
    const origin = await server.start();
    this._session = { root, hostTabId, server, origin, tabId: null, unwatch: null };
    this._watchTabs();
    return this._session;
  }

  _showInTab(session, address) {
    const tabs = this._getTabViewManager();
    if (session.tabId != null && tabs.getEntry(session.tabId)) { tabs.navigate(session.tabId, address); return; }
    const tab = tabs.createTab(address, { activate: false, transient: true });
    session.tabId = tab.id;
    const events = new PreviewPageEvents({
      send: (event) => this._send(session, event),
      pathFor: (url) => PreviewSource.pathFor(url, session.root),
    });
    session.unwatch = events.watch(tabs.getEntry(tab.id).webContents);
  }

  _park(session) {
    const parked = this._getPreviewManager().attach({ tabId: session.tabId, hostTabId: session.hostTabId });
    if (!parked || !parked.success) throw new Error((parked && parked.error) || 'The preview could not be shown.');
  }

  _sessionOf(sender) {
    const session = this._session;
    if (!session) return null;
    return CodePreviewService._tabIdOf(this._getTabViewManager(), sender) === session.hostTabId ? session : null;
  }

  _watchTabs() {
    if (this._watchingTabs) return;
    this._watchingTabs = true;
    this._getTabViewManager().on('tabClosed', (tabId) => this._onTabClosed(tabId));
  }

  _onTabClosed(tabId) {
    const session = this._session;
    if (!session || (tabId !== session.tabId && tabId !== session.hostTabId)) return;
    this._session = null;
    if (session.unwatch) session.unwatch();
    session.server.stop();
    if (tabId === session.hostTabId) { this._getTabViewManager().closeTab(session.tabId); return; }
    this._send(session, { type: 'closed' });
  }

  _send(session, event) {
    const host = this._getTabViewManager().getEntry(session.hostTabId);
    if (!host || host.webContents.isDestroyed()) return;
    host.webContents.send(CodePreviewService.EVENT_CHANNEL, event);
  }

  static _addressOf(origin, path, url) {
    const typed = String(url || '').trim();
    if (typed) {
      if (!CodePreviewService.WEB_ADDRESS.test(typed)) throw new Error('A preview address starts with http:// or https://.');
      return typed;
    }
    const relative = String(path || '').replace(/\\/g, '/').replace(/^\/+/, '');
    return `${origin}/${relative.split('/').map(encodeURIComponent).join('/')}`;
  }

  static _tabIdOf(tabs, webContents) {
    for (const [id, entry] of tabs.tabs) {
      if (entry.webContents === webContents) return id;
    }
    return null;
  }
}

module.exports = CodePreviewService;

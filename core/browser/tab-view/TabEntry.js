const NavigationGenerations = require('./NavigationGenerations');
const TabKinds = require('./TabKinds');
const TabHosts = require('./TabHosts');

class TabEntry {
  constructor({ id, view, partition, url, title, customTitle, kind, silent, pinned, userPinned, keepAlive, hidden, openerTabId, hostId, transient }) {
    this.id = id;
    this.view = view;
    this.webContents = view.webContents;
    this.partition = partition;
    this.silent = !!silent;
    this.kind = kind || TabKinds.DEFAULT;
    this.pinned = !!pinned;
    this.userPinned = !!userPinned;
    this.keepAlive = !!keepAlive;
    this.hidden = !!hidden;
    this.transient = !!transient;
    this.hostId = Number.isInteger(hostId) ? hostId : TabHosts.MAIN_ID;
    this.viewSize = null;
    this.url = url;
    this.title = title;
    this.customTitle = customTitle || '';
    this.loading = false;
    this.canGoBack = false;
    this.canGoForward = false;
    this.zoomLevel = 1.0;
    this.createdAt = Date.now();
    this.openerTabId = Number.isFinite(openerTabId) ? openerTabId : null;
    this.lastNavigatedAt = null;
    this.lastActivatedAt = null;
    this.chromeHoldsKeyboard = false;
    this.editorKeys = false;
    this.lastHttpStatus = null;
    this.favicon = null;
    this.history = [];
    this.consoleLogs = [];
    this.dialogHandler = null;
    this.lastUserInputAt = 0;
    this.blockedPopups = [];
    this.signInReports = new Map();
    this._crashedAt = 0;
    this._errorPageFor = null;
    this._renderedSourceUrl = null;
    this._savesNextDownload = false;
    this._nav = NavigationGenerations.fresh();
  }

  applyNavEvent(kind, payload) {
    const decision = NavigationGenerations.decide(this._nav, kind, payload);
    this._nav = decision.nav;
    return decision;
  }

  hasShownPage() {
    return this.lastNavigatedAt !== null || this._errorPageFor !== null;
  }

  isInternal() {
    return TabKinds.isInternal(this.kind);
  }

  isAutomation() {
    return TabKinds.isAutomation(this.kind);
  }

  isInStrip() {
    return !this.silent && !this.hidden;
  }

  isMovable() {
    return this.isRegularBrowsing() && this.isInStrip() && !this.pinned && !this.isPrivate();
  }

  isPrivate() {
    return TabKinds.isPrivatePartition(this.partition);
  }

  isRegularBrowsing() {
    return !this.silent && !this.isInternal() && !this.isAutomation();
  }
}

module.exports = TabEntry;

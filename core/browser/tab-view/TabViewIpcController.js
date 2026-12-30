const { ipcMain } = require('electron');

class TabViewIpcController {
  static register(manager, notificationRelay) {
    TabViewIpcController._registerTabs(manager);
    TabViewIpcController._registerDownloads(manager.allDownloads || manager.downloads);
    ipcMain.on('tab-view:set-bounds', (event, bounds) => manager.setBounds(bounds, TabViewIpcController._windowOf(manager, event)));
    ipcMain.on('tab-view:editor-keys', (event, on) => manager.setEditorKeys(event.sender, !!on));
    ipcMain.on('tab-view:key-unclaimed', (event) => manager.runUnclaimedKey(event.sender));
    ipcMain.on('notification-intercepted', (event, data) => notificationRelay.relay(event.sender, data));
  }

  static _registerTabs(m) {
    const handle = (channel, fn) => ipcMain.handle(channel, fn);
    const windowOf = (e) => TabViewIpcController._windowOf(m, e);
    handle('tab-view:create', (e, url, options) => m.createTab(url, { ...(options || {}), windowId: windowOf(e) }));
    handle('tab-view:close', (_e, tabId) => m.closeTab(tabId));
    handle('tab-view:switch', (_e, tabId) => m.switchToTab(tabId));
    handle('tab-view:navigate', (_e, tabId, url) => m.chromeNavigation('navigate', tabId, url));
    handle('tab-view:reload', (_e, tabId) => m.chromeNavigation('reload', tabId));
    handle('tab-view:go-back', (_e, tabId) => m.chromeNavigation('goBack', tabId));
    handle('tab-view:go-forward', (_e, tabId) => m.chromeNavigation('goForward', tabId));
    handle('tab-view:get-history', (_e, tabId) => m.getHistory(tabId));
    handle('tab-view:go-to-index', (_e, tabId, index) => m.chromeNavigation('goToIndex', tabId, index));
    handle('tab-view:set-zoom', (_e, tabId, zoomLevel) => m.setZoom(tabId, zoomLevel));
    handle('tab-view:get-zoom', (_e, tabId) => m.getZoom(tabId));
    handle('tab-view:get-all', () => m.getAllTabs());
    handle('tab-view:get-order', () => m.getAllTabs({ includeSilent: true, includeInternal: true }));
    handle('tab-view:clear-cache', () => m.clearCache());
    handle('tab-view:set-persist', (_e, tabId, persist) => m.setTabPersistence(tabId, persist));
    handle('tab-view:show', (_e, tabId) => m.showTab(tabId));
    handle('tab-view:get-persisted', () => m.getPersistedTabs());
    handle('tab-view:stop', (_e, tabId) => m.stop(tabId));
    handle('tab-view:hard-reload', (_e, tabId) => m.chromeNavigation('reload', tabId, { ignoreCache: true }));
    handle('tab-view:move', (_e, tabId, toIndex) => m.moveTab(tabId, toIndex));
    handle('tab-view:set-pinned', (_e, tabId, pinned) => m.setTabPinned(tabId, !!pinned));
    handle('tab-view:rename', (_e, tabId, name) => m.renameTab(tabId, name));
    handle('tab-view:cycle', (e, delta) => m.cycleTab(Number(delta) || 1, windowOf(e)));
    handle('tab-view:select-index', (e, n) => m.selectTabByIndex(Number(n) || 0, windowOf(e)));
    handle('tab-view:reopen-closed', (e) => m.reopenClosedTab(windowOf(e)));
    handle('tab-view:focus-chrome', (e) => m.focusChrome(windowOf(e)));
    handle('tab-view:focus-page', (e) => m.focusPage(windowOf(e)));
    handle('tab-view:find', (_e, tabId, text, opts) => m.findInPage(tabId, text, opts || {}));
    handle('tab-view:stop-find', (_e, tabId, action) => m.stopFindInPage(tabId, action));
    handle('tab-view:print', (_e, tabId) => m.print(tabId));
    handle('tab-view:page-command', (_e, tabId, command) => m.runPageCommand(tabId, command));
    handle('tab-view:toggle-devtools', (_e, tabId) => m.toggleDevTools(tabId));
    handle('tab-view:pip-state', (_e, tabId) => m.pictureInPictureState(tabId));
    handle('tab-view:pip-toggle', (_e, tabId) => m.togglePictureInPicture(tabId));
    handle('tab-view:popup-open', (_e, tabId, index) => m.openBlockedPopup(tabId, index));
    handle('tab-view:popup-allow-site', (_e, tabId) => m.allowPopups(tabId));
  }

  static _windowOf(manager, event) {
    return manager.windowIdForSender(event && event.sender);
  }

  static _registerDownloads(downloads) {
    ipcMain.handle('tab-view:download-list', () => downloads.list());
    ipcMain.handle('tab-view:download-open', (_e, id) => downloads.open(id));
    ipcMain.handle('tab-view:download-show', (_e, id) => downloads.showInFolder(id));
    ipcMain.handle('tab-view:download-cancel', (_e, id) => downloads.cancel(id));
    ipcMain.handle('tab-view:download-clear', () => downloads.clearFinished());
  }
}

module.exports = TabViewIpcController;

import Clipboard from '../../../core/llm-server/ui/js/dom/Clipboard.js';
import ToolbarTips from '../nav/ToolbarTips.js';

export default class TabContextMenu {
  static WIDTH = 220;

  constructor({ store, strip, tabActions, contributors, popupMenu, host }) {
    this._store = store;
    this._strip = strip;
    this._tabs = tabActions;
    this._contributors = contributors;
    this._menu = popupMenu;
    this._host = host;
    this._tips = new ToolbarTips({ host });
  }

  async show(x, y, tabId) {
    this._host.hide();
    const tab = this._store.get(tabId);
    if (!tab) return;
    const [video] = await Promise.all([TabContextMenu._videoOf(tab, tabId), this._tabs.syncZoom(tabId)]);
    const { items, map } = await this.build(tab, tabId, video);
    this._menu.open('context', items, map, { x, y, width: TabContextMenu.WIDTH });
  }

  async build(tab, tabId, video = null) {
    const items = [];
    const map = {};
    const add = (action, label, fn, opts = {}) => { items.push(Object.assign({ action, label }, opts)); map[action] = fn; };
    const user = (tab.kind || 'user') === 'user';
    if (user) this._addPageItems(add, items, tab, tabId, video);
    this._addZoomItems(add, tab, tabId);
    if (user) await this._addPersistItems(add, items, tab, tabId, map);
    if (!tab.pinned) this._addCloseItems(add, items, tabId);
    return { items, map };
  }

  static async _videoOf(tab, tabId) {
    const api = window.tabAPI;
    if ((tab.kind || 'user') !== 'user' || !api || typeof api.getPictureInPicture !== 'function') return null;
    try { return await api.getPictureInPicture(tabId); } catch (_) { return null; }
  }

  _addPageItems(add, items, tab, tabId, video) {
    const api = window.tabAPI;
    add('reload', 'Reload', () => api && api.reload(tabId));
    add('duplicate', 'Duplicate', () => { if (tab.url) this._tabs.create(tab.url, { activate: true }); });
    if (api && typeof api.setPinned === 'function') {
      add('pin', tab.userPinned ? 'Unpin tab' : 'Pin tab', () => api.setPinned(tabId, !tab.userPinned));
    }
    if (api && typeof api.rename === 'function') {
      add('rename', 'Rename tab', () => this._strip.nameEditor.begin(tabId));
      if (tab.customTitle) add('rename-reset', 'Reset tab name', () => api.rename(tabId, ''));
    }
    if (api && typeof api.moveToNewWindow === 'function' && !tab.pinned && this._strip.visibleIds().length > 1) {
      add('move-window', 'Move tab to new window', () => api.moveToNewWindow(tabId));
    }
    add('copy-url', 'Copy URL', () => { if (tab.url) Clipboard.copyText(tab.url); });
    if (api && typeof api.setMuted === 'function') add('mute', tab.muted ? 'Unmute tab' : 'Mute tab', () => api.setMuted(tabId, !tab.muted));
    if (video && (video.active || video.available)) {
      add('picture-in-picture', video.active ? 'Exit picture in picture' : 'Picture in picture', () => this._togglePictureInPicture(tab, tabId));
    }
    items.push({ sep: true });
  }

  async _togglePictureInPicture(tab, tabId) {
    const result = await window.tabAPI.togglePictureInPicture(tabId);
    if (result && !result.success && tab.tabElement) this._tips.say(tab.tabElement, result.error);
  }

  _addZoomItems(add, tab, tabId) {
    add('zoom-in', 'Zoom in', () => this._tabs.zoom(tabId, 0.1));
    add('zoom-out', 'Zoom out', () => this._tabs.zoom(tabId, -0.1));
    add('zoom-reset', `Reset zoom (${Math.round(tab.zoomLevel * 100)}%)`, () => this._tabs.zoom(tabId, 0, true));
  }

  async _addPersistItems(add, items, tab, tabId, map) {
    const api = window.tabAPI;
    items.push({ sep: true });
    if (tab.keepAlive) add('persist-off', 'Stop persisting tab', () => { if (api && api.setPersist) api.setPersist(tabId, false); }, { check: true });
    else add('persist-on', 'Persist tab', () => { if (api && api.setPersist) api.setPersist(tabId, true); });
    const extra = await this._contributors.collect(tab, tabId, map);
    if (extra.length) { items.push({ sep: true }); items.push(...extra); }
  }

  _addCloseItems(add, items, tabId) {
    const ids = this._strip.visibleIds();
    const idx = ids.indexOf(tabId);
    const unpinned = (id) => { const t = this._store.get(id) || {}; return !t.pinned && !t.userPinned; };
    const others = ids.filter((id) => id !== tabId && unpinned(id));
    const toRight = idx >= 0 ? ids.slice(idx + 1).filter(unpinned) : [];
    items.push({ sep: true });
    add('close', 'Close tab', () => this._tabs.close(tabId));
    add('close-others', 'Close other tabs', () => { for (const id of others) this._tabs.close(id); }, { disabled: !others.length });
    add('close-right', 'Close tabs to the right', () => { for (const id of toRight) this._tabs.close(id); }, { disabled: !toRight.length });
  }
}

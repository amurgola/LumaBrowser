import FaviconCache from '../favicons/FaviconCache.js';
import BoundElement from '../app/BoundElement.js';

export default class PersistedTabsMenu {
  static WIDTH = 340;
  static NORMAL_TITLE = 'Persisted tabs running in the background';
  static NORMAL_LABEL = 'Persisted tabs';
  static DEFAULT_REASON = 'The site asks to sign in again.';

  static GROUPS = [
    { heading: 'Signed out', holds: (tab) => !!tab.signIn },
    { heading: 'In the background', holds: (tab) => !tab.signIn && !!tab.hidden },
    { heading: 'Open tabs', holds: (tab) => !tab.signIn && !tab.hidden },
  ];

  constructor({ store, popupMenu, favicons }) {
    this._store = store;
    this._menu = popupMenu;
    this._favicons = favicons;
    this._button = new BoundElement('tabStripTools');
  }

  refreshButton() {
    const count = this._store.keepAliveCount();
    this._button.set({ count, ...PersistedTabsMenu.buttonLook(count ? this._store.signedOutCount() : 0) });
  }

  async show() {
    const btn = document.getElementById('persistedTabsBtn');
    if (!btn || !window.tabAPI || !window.tabAPI.getPersisted) return;
    let list = [];
    try { list = await window.tabAPI.getPersisted(); } catch (_) { list = []; }
    if (!list.length) { this.refreshButton(); return; }
    const { items, map } = PersistedTabsMenu.build(list, this._favicons);
    const r = btn.getBoundingClientRect();
    this._menu.open('context', items, map, { x: r.left, y: r.bottom + 4, width: PersistedTabsMenu.WIDTH });
  }

  static build(list, favicons) {
    const items = [];
    const map = {};
    for (const group of PersistedTabsMenu.GROUPS) {
      const tabs = list.filter(group.holds);
      if (!tabs.length) continue;
      if (items.length) items.push({ sep: true });
      items.push({ heading: group.heading });
      for (const tab of tabs) items.push(PersistedTabsMenu._row(tab, map, favicons));
    }
    return { items, map };
  }

  static signedOutPhrase(count) {
    return count === 1 ? '1 persisted tab is signed out' : `${count} persisted tabs are signed out`;
  }

  static buttonLook(signedOut) {
    const phrase = signedOut > 0 ? PersistedTabsMenu.signedOutPhrase(signedOut) : null;
    return {
      signedOut: signedOut > 0,
      title: phrase ? `${phrase}. Click to sign in again.` : PersistedTabsMenu.NORMAL_TITLE,
      label: phrase || PersistedTabsMenu.NORMAL_LABEL,
    };
  }

  static _row(tab, map, favicons) {
    const action = `persisted-${tab.id}`;
    map[action] = () => (tab.hidden ? window.tabAPI.show(tab.id) : window.tabAPI.switch(tab.id));
    const host = FaviconCache.host(tab.url) || tab.url || '';
    const row = {
      action,
      label: tab.customTitle || tab.title || tab.url || 'Tab',
      sub: host,
      icon: favicons ? favicons.rowIcon(tab.url, tab.title) : null,
    };
    if (!tab.signIn) return row;
    return { ...row, sub: host ? `Signed out, ${host}` : 'Signed out', title: tab.signIn.reason || PersistedTabsMenu.DEFAULT_REASON };
  }
}

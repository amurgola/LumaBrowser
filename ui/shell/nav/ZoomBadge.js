import BoundElement from '../app/BoundElement.js';
import TabActions from '../tabs/TabActions.js';

export default class ZoomBadge {
  static WIDTH = 196;

  static HEIGHT = 38;

  static STEP = 0.1;

  constructor({ store, host, tabActions }) {
    this._store = store;
    this._host = host;
    this._tabs = tabActions;
    this._badge = new BoundElement('urlBarZoom');
    this.menuOpen = false;
    this.el = null;
    host.onHide(() => { this.menuOpen = false; });
    host.addDismissExemption((e) => this.menuOpen && !!this.el && this.el.contains(e.target));
  }

  install() {
    this.el = document.getElementById('urlBarZoom');
    if (this.el) this.el.addEventListener('click', () => this.toggleMenu());
  }

  update(tab) {
    if (!this.el) return;
    const percent = ZoomBadge.percentOf(tab);
    this._badge.set({ zoomed: percent !== 100, percentText: `${percent}%`, title: `This page is zoomed to ${percent}%` });
    if (this.menuOpen) this._host.redraw(ZoomBadge.surface(percent));
  }

  static percentOf(tab) {
    return Math.round(((tab && tab.zoomLevel) || 1) * 100);
  }

  toggleMenu() {
    if (this.menuOpen) { this._host.hide(); return; }
    const tab = this._store.active();
    if (!tab) return;
    this._host.hide();
    const r = this.el.getBoundingClientRect();
    this._host.show('context', {
      surface: ZoomBadge.surface(ZoomBadge.percentOf(tab)),
      x: r.right - ZoomBadge.WIDTH, y: r.bottom + 6, width: ZoomBadge.WIDTH, estHeight: ZoomBadge.HEIGHT,
    });
    this.menuOpen = true;
    this._host.armDismiss();
  }

  static surface(percent) {
    return {
      kind: 'zoom',
      key: 'zoom',
      rows: [
        { kind: 'out', key: 'out', action: 'zoom-out', disabled: percent <= TabActions.ZOOM_MIN * 100 },
        { kind: 'percent', key: 'percent', label: `${percent}%` },
        { kind: 'in', key: 'in', action: 'zoom-in', disabled: percent >= TabActions.ZOOM_MAX * 100 },
        { kind: 'reset', key: 'reset', action: 'zoom-reset', disabled: percent === 100 },
      ],
    };
  }

  handleAction(payload) {
    const id = this._store.activeTabId;
    if (payload.action === 'zoom-in') this._tabs.zoom(id, ZoomBadge.STEP);
    else if (payload.action === 'zoom-out') this._tabs.zoom(id, -ZoomBadge.STEP);
    else if (payload.action === 'zoom-reset') { this._host.hide(); this._tabs.zoom(id, 0, true); }
  }
}

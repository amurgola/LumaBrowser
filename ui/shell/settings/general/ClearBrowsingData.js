import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class ClearBrowsingData {
  static ANCHOR = 'gsClearData';

  static TAB = 'privacy';

  static DEFAULTS = { range: 'all', history: true, cookies: false, cache: true, downloads: false };

  static NAMES = { history: 'history', cookies: 'cookies and site data', cache: 'cache', downloads: 'downloads list' };

  constructor({ feedback, historyModal = null }) {
    this._feedback = feedback;
    this._history = historyModal;
    this._view = new ResonantView({
      state: { ...ClearBrowsingData.DEFAULTS, busy: false },
      handlers: { clear: () => this.clear() },
    });
  }

  install() {
    const host = document.getElementById(ClearBrowsingData.ANCHOR);
    if (!host || !window.ipcBridge) return false;
    this._view.mount(host);
    return true;
  }

  selection() {
    const state = this._view.state;
    return { range: state.range, history: state.history, cookies: state.cookies, cache: state.cache, downloads: state.downloads };
  }

  static summary(cleared) {
    const parts = (cleared || []).map((c) => ClearBrowsingData.NAMES[c] || c);
    return parts.length ? `Cleared ${parts.join(', ')}` : 'Nothing selected';
  }

  async clear() {
    const what = this.selection();
    if (!what.history && !what.cookies && !what.cache && !what.downloads) { this._feedback.toast('Pick what to clear', 'bad'); return; }
    this._view.state.busy = true;
    try {
      const res = await window.ipcBridge.invoke('core.browsingData.clear', what);
      if (res && res.success) {
        this._feedback.toast(ClearBrowsingData.summary(res.cleared), 'ok');
        if (what.history && this._history && this._history.isOpen()) this._history.refresh();
      } else {
        this._feedback.toast((res && res.error) || 'Could not clear', 'bad');
      }
    } finally {
      this._view.state.busy = false;
    }
  }

  static reveal() {
    const el = document.getElementById(ClearBrowsingData.ANCHOR);
    if (el && el.tagName === 'DETAILS') el.open = true;
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'center' });
  }
}

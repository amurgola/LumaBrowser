import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import ClearBrowsingData from './ClearBrowsingData.js';
import SettingToggle from './SettingToggle.js';

export default class ClearOnExitChoices {
  static ANCHOR = 'gsClearOnExit';

  static KINDS = Object.keys(ClearBrowsingData.NAMES);

  constructor({ feedback }) {
    this._view = new ResonantView({
      state: { ...ClearOnExitChoices._none(), summary: ClearOnExitChoices.summary({}) },
      handlers: {
        saveHistory: this._saver('history', feedback),
        saveCookies: this._saver('cookies', feedback),
        saveCache: this._saver('cache', feedback),
        saveDownloads: this._saver('downloads', feedback),
      },
    });
  }

  install() {
    const host = document.getElementById(ClearOnExitChoices.ANCHOR);
    if (!host || !window.ipcBridge) return false;
    this._view.mount(host);
    this.load();
    return true;
  }

  async load() {
    try {
      const res = await window.ipcBridge.invoke('core.browsingData.getClearOnExit');
      if (res && res.success) this._view.set({ ...res.selection, summary: ClearOnExitChoices.summary(res.selection) });
    } catch (_) {}
  }

  selection() {
    const state = this._view.state;
    return Object.fromEntries(ClearOnExitChoices.KINDS.map((kind) => [kind, state[kind] === true]));
  }

  static summary(selection) {
    const names = ClearOnExitChoices.KINDS.filter((kind) => selection[kind]).map((kind) => ClearBrowsingData.NAMES[kind]);
    return names.length ? `Every time you quit: ${names.join(', ')}.` : 'Nothing is cleared when you quit.';
  }

  static _none() {
    return Object.fromEntries(ClearOnExitChoices.KINDS.map((kind) => [kind, false]));
  }

  _saver(kind, feedback) {
    return SettingToggle.handler(
      () => this._view.state, kind,
      () => window.ipcBridge.invoke('core.browsingData.setClearOnExit', this.selection()),
      feedback,
      () => { this._view.state.summary = ClearOnExitChoices.summary(this.selection()); },
    );
  }
}

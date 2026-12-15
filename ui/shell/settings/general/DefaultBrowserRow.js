import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class DefaultBrowserRow {
  static CHECKING = 'Checking...';

  constructor({ feedback }) {
    this._feedback = feedback;
    this._view = new ResonantView({
      state: { stateText: DefaultBrowserRow.CHECKING, canMake: false },
      handlers: { make: () => this._make() },
    });
  }

  install() {
    const host = document.getElementById('gsDefaultBrowserRow');
    if (!host || !window.ipcBridge) return false;
    this._view.mount(host);
    document.addEventListener('settings:open', () => this.refresh());
    window.addEventListener('focus', () => { if (this._waiting) this.refresh(); });
    return true;
  }

  static text(status) {
    if (!status || !status.supported) return 'This system does not let apps register as a browser.';
    return status.isDefault ? 'LumaBrowser opens web links from other apps.' : 'Another browser opens web links from other apps.';
  }

  async refresh() {
    let status = null;
    try { status = await window.ipcBridge.invoke('core.defaultBrowser.status'); } catch (_) { status = null; }
    this._view.set({
      stateText: DefaultBrowserRow.text(status),
      canMake: !!(status && status.supported && !status.isDefault),
    }).flush();
    if (status && status.isDefault) this._waiting = false;
  }

  async _make() {
    const res = await window.ipcBridge.invoke('core.defaultBrowser.makeDefault');
    if (!res || !res.success) { this._feedback.toast((res && res.error) || 'Could not register LumaBrowser', 'bad'); return; }
    this._waiting = true;
    if (res.opened === 'settings') this._feedback.toast('Pick LumaBrowser as the web browser in the Windows page that opened.', 'ok');
    await this.refresh();
  }
}

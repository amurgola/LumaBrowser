import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class LocalApiPanel {
  static DEFAULT_PORT = 8317;

  constructor({ feedback }) {
    this._feedback = feedback;
    this._editingPort = false;
    this._view = new ResonantView({
      state: { enabled: false, port: '', urlText: LocalApiPanel.urlText({}), statusText: '', statusOk: false, error: '' },
      handlers: {
        saveEnabled: (_, event) => this._saveEnabled(event.target),
        savePort: (_, event) => this._savePort(event.target),
        editPort: () => { this._editingPort = true; },
        leavePort: () => { this._editingPort = false; },
      },
    });
  }

  install() {
    this._api = window.localApiAPI;
    const settingsBtn = document.getElementById('settingsBtn');
    const host = document.getElementById('gsSecLocalApi');
    if (!this._api || !settingsBtn || !host) return;
    this._view.mount(host);
    settingsBtn.addEventListener('click', () => this.load());
    this.load();
  }

  async load() {
    try { this.apply(await this._api.getConfig()); } catch (e) { console.error('local api load failed:', e); }
  }

  apply(cfg) {
    if (!cfg || !this._view.isMounted) return;
    const values = { enabled: !!cfg.enabled, urlText: LocalApiPanel.urlText(cfg), error: cfg.error || '', ...LocalApiPanel.status(cfg) };
    if (!this._editingPort) values.port = String(cfg.port || LocalApiPanel.DEFAULT_PORT);
    this._view.set(values);
  }

  static urlText(cfg) {
    return cfg.baseUrl || `http://127.0.0.1:${cfg.port || LocalApiPanel.DEFAULT_PORT}/v1`;
  }

  static status(cfg) {
    if (cfg.running && cfg.modelLoaded) return { statusText: `Live, serving ${cfg.model}`, statusOk: true };
    if (cfg.running) return { statusText: 'Listening. No model loaded yet, requests get a 503 until one starts.', statusOk: false };
    return { statusText: '', statusOk: false };
  }

  async _saveEnabled(toggle) {
    const r = await this._api.setEnabled(this._view.state.enabled);
    if (r && r.success === false) {
      this._view.state.enabled = false;
      this._feedback.markSaved(toggle, false, r.error || 'Could not start the local API.');
    } else {
      this._feedback.markSaved(toggle, true);
    }
    if (r && r.config) this.apply(r.config);
  }

  async _savePort(input) {
    const r = await this._api.setPort(parseInt(this._view.state.port, 10));
    if (r && r.success === false) this._feedback.markSaved(input, false, r.error || 'Invalid port.');
    else this._feedback.markSaved(input, true);
    if (r && r.config) this.apply(r.config);
  }
}

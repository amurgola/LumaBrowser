import DiagnosticsCardView from './DiagnosticsCardView.js';

export default class ApiSecurityCard {
  static MARKUP = '<span res="note" res-display="ready && note"></span>'
    + '<span res-display="ready && mode === \'off\'">API security is off. The local LLM and Image servers accept any request on 127.0.0.1.<br><br>'
    + 'If you ever expose either server beyond localhost, enable API security in General Settings → API Security so a Bearer key is required.</span>'
    + '<span res-display="ready && mode === \'noKeys\'"><strong>API security is on but no keys exist.</strong> The local LLM and Image servers will refuse '
    + 'to start until you create a key in General Settings → API Security.</span>'
    + '<span res-display="ready && mode === \'on\'">API security is on. Both local servers require a Bearer key (<span res="keyCount"></span> configured).<br><br>'
    + 'llama-server enforces the first key natively. sd-server is fronted by a Node proxy that accepts any of the configured keys.<br><br>'
    + 'Manage keys in General Settings → API Security. Key changes take effect on the next server start.</span>';

  constructor(doc) {
    this._card = new DiagnosticsCardView(doc, {
      bodyId: 'apiSecurityBody',
      pillId: 'apiSecurityPill',
      markup: ApiSecurityCard.MARKUP,
      state: { note: '', mode: '', keyCount: 0 },
    });
  }

  get frame() {
    return this._card;
  }

  async render(apiSecurity) {
    if (!apiSecurity || typeof apiSecurity.get !== 'function') {
      this._card.show({ text: 'n/a' }, { note: 'API security status unavailable.', mode: '' });
      return;
    }
    try {
      const view = ApiSecurityCard.view(await apiSecurity.get());
      this._card.show({ text: view.pillText, tone: view.pillTone }, { note: '', mode: view.mode, keyCount: view.keyCount });
    } catch (err) {
      this._card.show({ text: 'error', tone: 'bad' }, { note: `Failed to read API security: ${err && err.message ? err.message : err}`, mode: '' });
    }
  }

  static view(cfg) {
    const required = !!(cfg && cfg.requireApiKey);
    const keyCount = (cfg && Array.isArray(cfg.apiKeys)) ? cfg.apiKeys.length : 0;
    const ok = required && keyCount > 0;
    return {
      pillTone: ok ? 'ok' : (required ? 'bad' : ''),
      pillText: ok ? `${keyCount} ${keyCount === 1 ? 'key' : 'keys'}` : (required ? 'no keys' : 'off'),
      mode: ApiSecurityCard._mode(required, keyCount),
      keyCount,
    };
  }

  static _mode(required, keyCount) {
    if (!required) return 'off';
    return keyCount === 0 ? 'noKeys' : 'on';
  }
}

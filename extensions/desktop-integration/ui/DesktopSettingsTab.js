import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import FieldForm from '../../../core/llm-server/ui/js/forms/FieldForm.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import ExtensionIpc from '../../ui-kit/ui/ExtensionIpc.js';

export default class DesktopSettingsTab {
  static EXTENSION_ID = 'desktop-integration';

  static ROTATE_QUESTION = 'Clients that do not read the handshake file stop working until they get the new token.';
  static CHANGED_CHANNEL = 'ext.desktop-integration.changed';
  static STATUS_CLEAR_MS = 2500;
  static MASK = '•'.repeat(24);
  static HOTKEY_PLACEHOLDER = 'e.g. Ctrl+Alt+Shift+R (empty = off)';

  static SETTINGS_HTML = `
    <div class="luma-callout">
      Lets programs on this computer (taskbar and shell mods, AutoHotkey, PowerToys, scripts) talk to Luma over a local API at
      <span class="luma-code-inline" id="ext-dsk-base" res="baseUrl">/api/desktop</span>. Clients find the port and token in the handshake file below.
    </div>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-dsk-token">Desktop token</label>
      <input type="text" class="luma-field-input" id="ext-dsk-token" readonly autocomplete="off" spellcheck="false" res="tokenText">
      <div class="luma-form-actions">
        <button type="button" class="luma-btn luma-btn--sm" id="ext-dsk-reveal" res="revealLabel" res-onclick="res.reveal">Show</button>
        ${UiParts.button({ label: 'Copy', on: 'copy', small: true, id: 'ext-dsk-copy' })}
        ${UiParts.button({ label: 'Rotate', on: 'rotate', small: true, id: 'ext-dsk-rotate' })}
        <span id="ext-dsk-status" role="status" aria-live="polite" res="statusText" res-style="statusError ? 'luma-form-err' : 'luma-muted'"></span>
      </div>
      <div class="luma-field-help">Clients send it as <span class="luma-code-inline">X-Luma-Desktop-Token</span> (or <span class="luma-code-inline">Authorization: Bearer</span>). Rotating stops the old token at once; clients that read the handshake file pick up the new one by themselves.</div>
    </div>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-dsk-handshake">Handshake file</label>
      <input type="text" class="luma-field-input" id="ext-dsk-handshake" readonly spellcheck="false" res="handshakePath">
      <div class="luma-field-help" id="ext-dsk-handshake-help" res="handshakeHelp"></div>
    </div>
    <h3 class="luma-section-label">Features</h3>
    <div class="luma-list" id="ext-dsk-features" res="features" res-use="dskFeature" res-use-by="kind" res-empty="dskNoFeatures" res-container></div>
    <h3 class="luma-section-label">Connected clients</h3>
    <div class="luma-list" id="ext-dsk-clients" res="clients" res-use="dskClient" res-empty="dskNoClients" res-container></div>
  `;

  static FEATURE = '<div class="luma-card luma-card--center"><div class="luma-card-main">'
    + '<div class="luma-card-top"><span class="luma-card-name" res-prop="label"></span><span class="luma-badge muted" res-prop="id"></span>'
    + '<span class="luma-badge bad" res-display="error" res-attr="{ title: item.error || null }">Failed to start</span></div>'
    + '<div class="luma-card-desc" res-display="description" res-prop="description"></div>'
    + '<div res-prop="settingsBlock" res-use="dskSettingsBlock"></div>'
    + '</div>'
    + '<label class="luma-switch"><input type="checkbox" res-prop="enabled" res-onchange="res.toggleFeature"'
    + ' res-attr="{ \'data-feature\': item.id, \'aria-label\': \'Enable \' + item.label }"><span class="luma-switch-track"></span></label>'
    + '</div>';

  static SETTINGS_BLOCK = '<details class="gs-disclosure"><summary>Settings</summary><div res-attr="{ \'data-settings-of\': item.id }"></div></details>';

  static FAILED = '<div class="luma-card"><div class="luma-card-main">'
    + '<div class="luma-card-top"><span class="luma-card-name" res-prop="folder"></span><span class="luma-badge bad">Not loaded</span></div>'
    + '<div class="luma-card-desc" res-prop="error"></div></div></div>';

  static CLIENT = '<div class="luma-card"><div class="luma-card-main">'
    + '<div class="luma-card-top"><span class="luma-card-name" res-prop="name"></span><span class="luma-badge muted" res-display="version" res-prop="version"></span></div>'
    + '<div class="luma-card-desc" res-prop="usage"></div></div></div>';

  static TEMPLATES = {
    dskFeature: DesktopSettingsTab.FEATURE,
    'dskFeature:failed': DesktopSettingsTab.FAILED,
    dskSettingsBlock: DesktopSettingsTab.SETTINGS_BLOCK,
    dskNoFeatures: UiParts.empty('No feature modules are installed.', { plain: true }),
    dskClient: DesktopSettingsTab.CLIENT,
    dskNoClients: UiParts.empty('No desktop client has connected since Luma started.', { plain: true }),
  };

  constructor() {
    this._ipc = null;
    this._invoke = null;
    this._container = null;
    this._view = null;
    this._forms = new Map();
    this._token = '';
    this._revealed = false;
    this._statusTimer = null;
    this._detach = null;
  }

  async activate(context) {
    this._ipc = context.ipcBridge;
    this._invoke = ExtensionIpc.invoker(context.ipcBridge, DesktopSettingsTab.EXTENSION_ID);
    this._container = this._registerTab(context.slotManager);
    if (!this._container) return;
    this._view = this._buildView().mount(this._container);
    this._listen();
    await this._load();
  }

  deactivate() {
    if (this._detach) { try { this._detach(); } catch (_) {} }
    this._detach = null;
  }

  _registerTab(slotManager) {
    return slotManager.register('settings-tab', DesktopSettingsTab.EXTENSION_ID, DesktopSettingsTab.SETTINGS_HTML, {
      label: 'Desktop Integration',
      tabId: DesktopSettingsTab.EXTENSION_ID,
      onActivate: () => this._load(),
    });
  }

  _buildView() {
    return new ResonantView({
      templates: DesktopSettingsTab.TEMPLATES,
      state: {
        baseUrl: '/api/desktop', tokenText: '', revealLabel: 'Show', statusText: '', statusError: false,
        handshakePath: '', handshakeHelp: '', features: [], clients: [],
      },
      handlers: {
        reveal: () => { this._revealed = !this._revealed; this._paintToken(); },
        copy: () => this._copy(),
        rotate: () => this._rotate(),
        toggleFeature: (row) => this._toggle(row),
      },
    });
  }

  _listen() {
    if (!this._ipc || typeof this._ipc.on !== 'function') return;
    const detach = this._ipc.on(DesktopSettingsTab.CHANGED_CHANNEL, () => this._load());
    this._detach = typeof detach === 'function' ? detach : null;
  }

  async _load() {
    try {
      const r = await this._invoke('getInfo');
      if (r && r.success !== false) this._fill(r);
    } catch (e) {
      console.error('desktop-integration: failed to load settings:', e);
    }
  }

  _fill(info) {
    this._token = info.token || '';
    const features = info.features || [];
    this._view.set({
      baseUrl: info.baseUrl || info.apiBase || '/api/desktop',
      handshakePath: info.handshakePath || '',
      handshakeHelp: info.handshakeWritten
        ? 'Written. Holds the port, token, app version and enabled features; rewritten on every change.'
        : 'Not written yet: the local API is off or has not started (Settings > API).',
      features: features.map((f) => DesktopSettingsTab._featureRow(f)).concat((info.failed || []).map((f) => DesktopSettingsTab._failedRow(f))),
      clients: (info.clients || []).map((c) => DesktopSettingsTab._clientRow(c)),
    });
    this._paintToken();
    this._view.flush();
    this._syncSettings(features);
  }

  _paintToken() {
    this._view.set({
      tokenText: this._revealed ? this._token : (this._token ? DesktopSettingsTab.MASK : ''),
      revealLabel: this._revealed ? 'Hide' : 'Show',
    });
  }

  static _featureRow(f) {
    const hasSettings = Array.isArray(f.settings) && f.settings.length > 0;
    return {
      key: `feature:${f.id}`,
      kind: 'feature',
      id: f.id,
      label: f.label || '',
      description: f.description || '',
      error: f.error || '',
      enabled: !!f.enabled,
      settingsBlock: hasSettings ? [{ key: f.id, id: f.id }] : [],
    };
  }

  static _failedRow(f) {
    return { key: `failed:${f.folder}`, kind: 'failed', folder: f.folder || '', error: f.error || '' };
  }

  static _clientRow(c) {
    const used = Object.entries(c.features || {}).map(([id, n]) => `${id} (${n})`).join(', ');
    return {
      key: c.name,
      name: c.name || '',
      version: c.version || '',
      usage: `Last seen ${DesktopSettingsTab._when(c.lastSeen)}, ${c.requests} request${c.requests === 1 ? '' : 's'}${used ? `, used ${used}` : ''}`,
    };
  }

  _syncSettings(features) {
    const kept = new Set();
    for (const feature of features) {
      const host = this._container.querySelector(`[data-settings-of="${DesktopSettingsTab._attr(feature.id)}"]`);
      if (!host) continue;
      kept.add(feature.id);
      const shape = DesktopSettingsTab._shape(feature.settings);
      const current = this._forms.get(feature.id);
      if (current && current.host === host && current.shape === shape) {
        current.form.setValues(Object.fromEntries(feature.settings.map((field) => [field.key, field.value])));
        continue;
      }
      const form = new FieldForm({
        fields: feature.settings.map((field) => DesktopSettingsTab._formField(field)),
        idPrefix: `ext-dsk-set-${feature.id}`,
        onCommit: (key, value) => this._saveSetting(feature.id, key, value),
      }).mount(host);
      this._forms.set(feature.id, { form, host, shape });
    }
    for (const id of [...this._forms.keys()]) if (!kept.has(id)) this._forms.delete(id);
  }

  static _shape(settings) {
    return JSON.stringify(settings.map(({ value, ...field }) => field));
  }

  static _formField(field) {
    return field.type === 'hotkey' ? { ...field, placeholder: DesktopSettingsTab.HOTKEY_PLACEHOLDER } : field;
  }

  async _saveSetting(featureId, key, value) {
    try {
      const r = await this._invoke('setFeatureSetting', featureId, key, value);
      if (r && r.success === false) throw new Error(r.error || 'Could not save the setting');
      this._flash('Saved');
    } catch (e) {
      this._flash(e.message || 'Could not save the setting', true);
    }
  }

  async _toggle(row) {
    const enabled = row.enabled;
    try {
      const r = await this._invoke('setFeatureEnabled', row.id, enabled);
      if (r && r.success === false) throw new Error(r.error || 'Could not change the feature');
      await this._load();
    } catch (e) {
      row.enabled = !enabled;
      this._flash(e.message || 'Could not change the feature', true);
    }
  }

  async _copy() {
    try {
      await navigator.clipboard.writeText(this._token);
      this._flash('Copied');
    } catch (_) {
      this._flash('Could not copy', true);
    }
  }

  async _rotate() {
    const ok = await Dialogs.confirm(DesktopSettingsTab.ROTATE_QUESTION, { title: 'Rotate the desktop token?', okLabel: 'Rotate' });
    if (!ok) return;
    try {
      const r = await this._invoke('rotateToken');
      if (!r || r.success === false) throw new Error((r && r.error) || 'Could not rotate');
      this._token = r.token;
      this._paintToken();
      this._flash('Rotated');
    } catch (e) {
      this._flash(e.message || 'Could not rotate', true);
    }
  }

  _flash(text, isError) {
    if (!this._view) return;
    this._view.set({ statusText: text, statusError: !!isError });
    this._view.flush();
    if (this._statusTimer) clearTimeout(this._statusTimer);
    if (!isError) this._statusTimer = setTimeout(() => this._view.set({ statusText: '' }), DesktopSettingsTab.STATUS_CLEAR_MS);
  }

  static _when(iso) {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return 'never';
    const secs = Math.max(0, Math.round((Date.now() - t) / 1000));
    if (secs < 60) return 'just now';
    if (secs < 3600) return `${Math.round(secs / 60)} min ago`;
    return new Date(t).toLocaleString();
  }

  static _attr(value) {
    return String(value).replace(/["\\]/g, '\\$&');
  }
}

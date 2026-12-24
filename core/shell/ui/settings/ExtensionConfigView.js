import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import ExtensionConfigHeader from './ExtensionConfigHeader.js';
import UiParts from '../../../llm-server/ui/js/templates/UiParts.js';

export default class ExtensionConfigView {
  static OPEN_SETUP_CHANNEL = 'core.llmServer.openSetup';

  static SAVE_BUTTON = /^\s*save\b/i;

  static MARKUP = '<div class="ext-config-screen" res-display="shown">'
    + ExtensionConfigHeader.MARKUP
    + '<div class="luma-muted ext-save-note" style="margin: 0 0 10px;" res-display="manualSave">This page saves when you click Save.</div>'
    + '<div class="ext-config-page" res-scope></div>'
    + '<div class="ext-default-config" res-display="isDefault">'
    + '<div class="ext-default-config-note" res-display="!setupLabel">This extension has no settings of its own. You can edit its code or export it from the buttons above.</div>'
    + '<div class="ext-default-config-note luma-callout" res-display="setupLabel">'
    + '<div style="margin-bottom: 8px;">This extension is configured in the LLM tab, under <b>Setup</b> as <b res="setupLabel"></b>.</div>'
    + UiParts.button({ label: 'Open in the LLM tab', on: 'openSetup', tone: 'primary', id: 'extOpenSetupTabBtn' }) + '</div>'
    + '<div class="ext-default-config-meta" res="metaRows" res-use="extConfigMeta" res-container></div>'
    + '</div></div>';

  static META_ROW = '<div class="ext-default-config-row"><span class="ext-default-config-key" res-prop="label"></span>'
    + '<span class="ext-default-config-val" res-prop="value"></span></div>';

  constructor({ host, meta, settingsEntries, hooks, fileActions, onBack, onOpenTab = () => {}, onShown = () => {} }) {
    this._meta = meta;
    this._entries = settingsEntries;
    this._hooks = hooks;
    this._fileActions = fileActions;
    this._onBack = onBack;
    this._onOpenTab = onOpenTab;
    this._onShown = onShown;
    this._extensionId = null;
    this._view = host ? this._buildView().mount(host) : null;
    this._pageSlot = host ? host.querySelector('.ext-config-page') : null;
  }

  show(extensionId) {
    if (!this._view) return;
    const entry = this._entries.get(extensionId);
    const meta = this._meta.get(extensionId);
    if (entry && entry.tab) { this._onOpenTab(entry.tab); return; }
    this._extensionId = extensionId;
    if (!entry) this._showDefault(extensionId, meta);
    else this._showPage(extensionId, entry, meta);
    this._onShown();
  }

  hide() {
    if (this._view) this._view.set({ shown: false }).flush();
  }

  _buildView() {
    return new ResonantView({
      markup: ExtensionConfigView.MARKUP,
      templates: { ...ExtensionConfigHeader.TEMPLATES, extConfigMeta: ExtensionConfigView.META_ROW },
      state: {
        shown: false, manualSave: false, isDefault: false, setupLabel: '', metaRows: [],
        ...ExtensionConfigHeader.state({}),
      },
      handlers: {
        configBack: () => this._onBack(),
        configEdit: () => this._fileActions.edit(this._extensionId),
        configExport: () => this._fileActions.export(this._extensionId),
        openSetup: () => this._openSetupTab(),
      },
    });
  }

  _showPage(extensionId, entry, meta) {
    const displayName = (meta && meta.name) || entry.label;
    this._view.set({
      ...this._header(meta, displayName, (entry.label && entry.label !== displayName) ? entry.label : ''),
      shown: true, isDefault: false, setupLabel: '', metaRows: [],
      manualSave: ExtensionConfigView._hasSaveButton(entry.element),
    }).flush();
    entry.element.style.display = '';
    this._pageSlot.replaceChildren(entry.element);
    if (entry.onActivate) {
      try { entry.onActivate(); } catch (e) { console.error('Extension onActivate error:', e); }
    }
  }

  _showDefault(extensionId, meta) {
    const name = (meta && meta.name) || extensionId;
    const setupTab = meta && meta.setupTab;
    this._pageSlot.replaceChildren();
    this._view.set({
      ...this._header(meta, name, ''),
      shown: true, isDefault: true, manualSave: false,
      setupLabel: setupTab ? (setupTab.label || name) : '',
      metaRows: ExtensionConfigView._metaRows(extensionId, meta),
    }).flush();
  }

  _header(meta, title, subtitle) {
    return ExtensionConfigHeader.state({
      title,
      subtitle,
      description: meta && meta.description,
      dependencies: (meta && meta.dependencies) || [],
    });
  }

  static _hasSaveButton(element) {
    return [...element.querySelectorAll('button')].some((b) => ExtensionConfigView.SAVE_BUTTON.test(b.textContent || ''));
  }

  static _metaRows(extensionId, meta) {
    const rows = [['Version', (meta && meta.version) || 'unknown'], ['Identifier', extensionId]];
    const extDir = (meta && (meta._dir || meta.dir)) || '';
    if (extDir) rows.push(['Location', extDir]);
    return rows.map(([label, value]) => ({ key: label, label, value }));
  }

  async _openSetupTab() {
    try {
      const r = await window.ipcBridge.invoke(ExtensionConfigView.OPEN_SETUP_CHANNEL, null);
      if (r && r.success === false) { this._hooks.toast(r.error || 'Could not open the LLM tab', 'bad'); return; }
      this._hooks.closeSettings();
    } catch (e) {
      this._hooks.toast(`Could not open the LLM tab: ${e.message}`, 'bad');
    }
  }
}

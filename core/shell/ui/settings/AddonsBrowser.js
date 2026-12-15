import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import ManifestCopy from './ManifestCopy.js';
import ExtCard from './ExtCard.js';

export default class AddonsBrowser {
  static CATALOG_CHANNEL = 'core.shell.getAvailableAddons';

  static INSTALL_CHANNEL = 'core.shell.downloadAndInstallAddon';

  static INTRO = 'Optional add-ons from lumabyte.com. They install in place and run without a restart.';

  static NEEDS_RESTART = { text: 'Restart to run', tone: 'warn', detail: 'Installed, but it could not be started right now. Restart LumaBrowser to run it.' };

  static MARKUP = '<div class="ext-addons-view ext-pane-section">'
    + `<p class="ext-pane-intro ext-pane-head">${AddonsBrowser.INTRO}</p>`
    + '<div id="ext-addons-list" res-style="phase !== \'ready\' ? \'luma-muted ext-addons-loading\' : \'\'">'
    + '<span res-display="phase === \'loading\'"><span class="luma-spinner"></span> Loading add-ons...</span>'
    + '<div class="luma-callout bad" res-display="phase === \'error\'" res="error"></div>'
    + '<div class="luma-empty" res-display="phase === \'empty\'">No optional add-ons are available right now.</div>'
    + '<div class="ext-item-list ext-list-view" res="cards" res-use="extCard" res-container></div>'
    + '</div></div>';

  constructor({ pane }) {
    this._pane = pane;
    this._view = null;
  }

  async load() {
    if (!this._pane || !window.ipcBridge) return;
    this._mount();
    this._view.set({ phase: 'loading', error: '', cards: [] });
    let res;
    try {
      res = await window.ipcBridge.invoke(AddonsBrowser.CATALOG_CHANNEL);
    } catch (e) {
      this._view.set({ phase: 'error', error: `Failed to load add-ons: ${e.message}` });
      return;
    }
    this._showCatalog(res);
  }

  _mount() {
    if (this._view) return;
    this._view = new ResonantView({
      markup: AddonsBrowser.MARKUP,
      templates: ExtCard.TEMPLATES,
      state: { phase: 'loading', error: '', cards: [] },
      handlers: {
        cardFold: (card) => ExtCard.toggle(card),
        cardPrimary: (card) => this._install(card, 'primary'),
        cardAction: (entry) => this._install(this._card(entry.target), entry),
      },
    }).mount(this._pane);
  }

  _showCatalog(res) {
    if (!res || !res.ok) {
      this._view.set({ phase: 'error', error: (res && res.error) || 'Could not load the add-on catalog.' });
      return;
    }
    const addons = res.extensions || [];
    this._view.set({ phase: addons.length ? 'ready' : 'empty', cards: addons.map((addon) => ExtCard.card(AddonsBrowser.spec(addon))) });
  }

  _card(key) {
    return this._view.state.cards.find((card) => card.key === key) || null;
  }

  static stateOf(addon) {
    if (!addon.installed) return 'install';
    if (addon.installedVersion && addon.version && AddonsBrowser.compareVersions(addon.version, addon.installedVersion) > 0) return 'update';
    return 'installed';
  }

  static spec(addon) {
    const state = AddonsBrowser.stateOf(addon);
    const size = addon.bytes ? `${(addon.bytes / 1024).toFixed(0)} KB` : '';
    const description = ManifestCopy.clean(addon.description || '');
    const details = [];
    if (addon.installedVersion) details.push({ label: 'Installed', value: `v${addon.installedVersion}` });
    if (addon.version) details.push({ label: 'Available', value: `v${addon.version}` });
    if (size) details.push({ label: 'Download', value: size });
    return {
      id: addon.id,
      name: addon.name || addon.id,
      version: addon.installedVersion || addon.version || '1.0.0',
      summary: description,
      description,
      details,
      status: state === 'installed' ? { text: 'Installed' } : null,
      primary: state === 'install' ? { action: 'install', label: 'Install', cls: 'ext-addon-get-btn' }
        : state === 'update' ? { action: 'install', label: `Update to v${addon.version}`, cls: 'ext-addon-get-btn' } : null,
      actions: state === 'installed' ? [{ action: 'install', label: 'Reinstall', cls: 'ext-addon-get-btn' }] : [],
    };
  }

  static compareVersions(a, b) {
    const pa = String(a).split('.');
    const pb = String(b).split('.');
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const x = pa[i] || '0';
      const y = pb[i] || '0';
      const nx = Number(x);
      const ny = Number(y);
      const diff = Number.isFinite(nx) && Number.isFinite(ny) ? nx - ny : x.localeCompare(y);
      if (diff) return diff > 0 ? 1 : -1;
    }
    return 0;
  }

  async _install(card, button) {
    if (!card) return;
    const label = ExtCard.buttonLabel(card, button);
    ExtCard.setOutcome(card, null);
    ExtCard.setButton(card, button, { label: 'Installing...', disabled: true });
    try {
      const result = await window.ipcBridge.invoke(AddonsBrowser.INSTALL_CHANNEL, card.id);
      if (result && result.success) AddonsBrowser._installed(card, button, result);
      else AddonsBrowser._failed(card, button, label, (result && result.error) || 'unknown error');
    } catch (e) {
      AddonsBrowser._failed(card, button, label, e.message);
    }
  }

  static _installed(card, button, result) {
    ExtCard.setButton(card, button, { label: 'Installed', disabled: true });
    if (!result.activated) ExtCard.setOutcome(card, AddonsBrowser.NEEDS_RESTART);
  }

  static _failed(card, button, label, message) {
    ExtCard.setButton(card, button, { label, disabled: false });
    ExtCard.setOutcome(card, { text: 'Install failed', tone: 'bad', detail: message });
  }
}

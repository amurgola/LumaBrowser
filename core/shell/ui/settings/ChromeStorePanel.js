import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import ExtCard from './ExtCard.js';
import UiParts from '../../../llm-server/ui/js/templates/UiParts.js';

export default class ChromeStorePanel {
  static PARTIAL = 'partial';

  static INSTALL_LABEL = 'Install';

  static BUSY_LABEL = 'Installing...';

  static MARKUP = '<div class="luma-callout bad" res-display="loadError" res="loadError"></div>'
    + '<div res-display="!loadError">'
    + '<div class="ext-pane-head"><h4 class="gs-subsection-title">Extension store</h4>'
    + '<input type="search" class="luma-field-input chrome-store-search" placeholder="Search" aria-label="Search extensions" res="query" res-oninput="res.search"></div>'
    + '<p class="ext-pane-intro">Chrome Web Store extensions that work in LumaBrowser. They download from Google and keep their data across updates.</p>'
    + '<div class="luma-callout bad chrome-store-error" res-display="installError" res="installError"></div>'
    + '<div class="chrome-store-list"><div res="groups" res-use="storeGroup" res-container></div>'
    + '<div class="luma-empty" res-display="groups.length === 0">No extensions match.</div></div>'
    + '<h5 class="ext-pane-group-label">Install from a link</h5>'
    + '<div class="gs-inline-controls chrome-store-custom">'
    + '<input type="text" class="form-input chrome-store-custom-input" placeholder="Chrome Web Store link or 32-letter extension id" aria-label="Chrome Web Store link or id" res="customLink" res-onkeydown="res.customKey">'
    + UiParts.button({
      labelVar: 'customLabel', on: 'installCustom', cls: 'chrome-store-custom-btn',
      attrs: 'disabled: customBusy',
    }) + '</div>'
    + '<p class="ext-pane-intro chrome-store-custom-note">Extensions outside the list may load but not work; see Limitations.</p>'
    + '</div>';

  static GROUP = '<div class="chrome-store-group"><h5 class="ext-pane-group-label" res-prop="label"></h5>'
    + '<div class="ext-item-list ext-list-view" res-prop="cards" res-use="extCard"></div></div>';

  constructor(container, { invoke, onInstalled, onRemove = null }) {
    this._container = container;
    this._invoke = invoke;
    this._onInstalled = onInstalled;
    this._onRemove = onRemove;
    this._entries = [];
    this._busyIds = new Set();
    this._openIds = new Set();
    this._view = null;
  }

  async load() {
    if (!this._container) return;
    this._mount();
    try {
      this._entries = await this._invoke('core.chromeExtensions.catalog');
    } catch (err) {
      this._view.set({ loadError: `Failed to load the extension store: ${err.message}` });
      return;
    }
    this._view.set({ loadError: '' });
    this._showList();
  }

  cardSpec(entry) {
    const busy = this._busyIds.has(entry.id);
    const partial = entry.compatibility === ChromeStorePanel.PARTIAL;
    let status = null;
    if (entry.installed) status = { text: 'Installed' };
    else if (partial) status = { text: 'Partial support', tone: 'warn' };
    return {
      id: entry.id,
      storeId: entry.id,
      name: entry.name,
      version: entry.installed ? entry.installedVersion : '',
      summary: entry.description,
      description: [entry.description, entry.notes].filter(Boolean).join(' '),
      open: this._openIds.has(entry.id),
      status,
      primary: entry.installed ? null : { action: 'install', label: busy ? ChromeStorePanel.BUSY_LABEL : ChromeStorePanel.INSTALL_LABEL, cls: 'chrome-store-install', disabled: busy },
      details: [
        { label: 'Category', value: entry.categoryLabel || '' },
        { label: 'Works', value: partial ? 'Partly; see the notes above' : 'As described' },
      ],
      actions: entry.installed ? [{ action: 'remove', label: 'Remove', cls: 'chrome-store-remove', danger: true }] : [],
    };
  }

  _mount() {
    if (this._view) return;
    this._view = new ResonantView({
      markup: ChromeStorePanel.MARKUP,
      templates: { ...ExtCard.TEMPLATES, storeGroup: ChromeStorePanel.GROUP },
      state: {
        loadError: '', installError: '', query: '', groups: [],
        customLink: '', customLabel: ChromeStorePanel.INSTALL_LABEL, customBusy: false,
      },
      handlers: {
        search: () => this._showList(),
        customKey: (_item, event) => { if (event.key === 'Enter') this._installCustom(); },
        installCustom: () => this._installCustom(),
        cardFold: (card) => this._fold(card),
        cardPrimary: (card) => this._installCard(card),
        cardAction: (entry) => this._remove(entry),
      },
    }).mount(this._container);
  }

  _showList() {
    const query = String(this._view.state.query || '').trim().toLowerCase();
    const visible = this._entries.filter((entry) => ChromeStorePanel._matches(entry, query));
    this._view.set({
      groups: ChromeStorePanel._groups(visible).map(([label, entries]) => ({
        key: label, label, cards: entries.map((entry) => ExtCard.card(this.cardSpec(entry))),
      })),
    }).flush();
  }

  _fold(card) {
    if (ExtCard.toggle(card)) this._openIds.add(card.id);
    else this._openIds.delete(card.id);
  }

  static _groups(entries) {
    const groups = new Map();
    for (const entry of entries) {
      if (!groups.has(entry.categoryLabel)) groups.set(entry.categoryLabel, []);
      groups.get(entry.categoryLabel).push(entry);
    }
    return [...groups.entries()];
  }

  static _matches(entry, query) {
    if (!query) return true;
    return [entry.name, entry.description, entry.notes, entry.categoryLabel].some((text) => String(text || '').toLowerCase().includes(query));
  }

  _remove(entry) {
    const found = this._entries.find((x) => x.id === entry.target);
    if (entry.id === 'remove' && found && this._onRemove) this._onRemove(found.id, found.name);
  }

  _installCard(card) {
    ExtCard.setButton(card, 'primary', { label: ChromeStorePanel.BUSY_LABEL, disabled: true });
    return this._install(card.id, () => ExtCard.setButton(card, 'primary', { label: ChromeStorePanel.INSTALL_LABEL, disabled: false }));
  }

  _installCustom() {
    const link = String(this._view.state.customLink || '').trim();
    if (!link || this._view.state.customBusy) return null;
    this._view.set({ customBusy: true, customLabel: ChromeStorePanel.BUSY_LABEL });
    const restore = () => this._view.set({ customBusy: false, customLabel: ChromeStorePanel.INSTALL_LABEL });
    return this._install(link, restore, () => { restore(); this._view.set({ customLink: '' }); });
  }

  async _install(idOrUrl, restore, onDone = null) {
    this._view.set({ installError: '' });
    this._busyIds.add(idOrUrl);
    let result;
    try {
      result = await this._invoke('core.chromeExtensions.installFromStore', idOrUrl);
    } catch (err) {
      result = { success: false, error: err.message };
    } finally {
      this._busyIds.delete(idOrUrl);
    }
    if (!result.success) {
      restore();
      this._showList();
      this._view.set({ installError: result.error || 'Install failed' });
      return;
    }
    if (onDone) onDone();
    await this.load();
    await this._onInstalled(result.extension);
  }
}

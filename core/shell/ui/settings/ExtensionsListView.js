import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import ExtCard from './ExtCard.js';

export default class ExtensionsListView {
  static CONSTRAINTS_CHANNEL = 'core.shell.getToggleConstraints';

  static ERRORS_CHANNEL = 'core.shell.getExtensionErrors';

  static INTRO = {
    active: 'Extensions add features to LumaBrowser. Clear the checkbox to turn one off; it moves to Inactive.',
    inactive: 'Extensions that are turned off. Check one to turn it back on.',
  };

  static MARKUP = '<div class="ext-pane-section" res-display="shown"><p class="ext-pane-intro ext-pane-head" res="intro"></p>'
    + '<div class="ext-item-list ext-list-view" res="cards" res-use="extCard" res-container></div>'
    + '<div class="luma-empty" res-display="cards.length === 0" res="emptyText"></div></div>';

  constructor({ panes, meta, rowFactory, onCount = () => {} }) {
    this._activeHost = panes.extensionsList || null;
    this._meta = meta;
    this._rowFactory = rowFactory;
    this._onCount = onCount;
    this._active = this._mountPane(this._activeHost, ExtensionsListView.INTRO.active);
    this._inactive = this._mountPane(panes.inactive || null, ExtensionsListView.INTRO.inactive);
  }

  isVisible() {
    return !!this._active && this._active.state.shown === true && this._activeHost.offsetParent !== null;
  }

  refreshIfVisible() {
    if (this.isVisible()) this.show();
  }

  async show() {
    if (!this._active) return;
    this._active.set({ shown: true });
    const constraints = await this._constraints();
    const errors = await this._errors();
    this._fill(constraints, errors);
  }

  hide() {
    if (this._active) this._active.set({ shown: false }).flush();
  }

  _mountPane(host, intro) {
    if (!host) return null;
    return new ResonantView({
      markup: ExtensionsListView.MARKUP,
      templates: ExtCard.TEMPLATES,
      state: { shown: true, intro, emptyText: '', cards: [] },
      handlers: this._handlers(() => this._viewOf(host)),
    }).mount(host);
  }

  _viewOf(host) {
    return host === this._activeHost ? this._active : this._inactive;
  }

  _handlers(view) {
    return {
      cardFold: (card) => ExtCard.toggle(card),
      cardCheck: (card) => this._rowFactory.toggle(card),
      cardPrimary: (card) => this._rowFactory.run(card.primaryAction, card),
      cardAction: (entry) => {
        const card = view().state.cards.find((row) => row.key === entry.target);
        if (card) this._rowFactory.run(entry.id, card);
      },
    };
  }

  _fill(constraints, errors) {
    const entries = this._sortedEntries();
    const isEnabled = (ext) => (constraints[ext.id] ? constraints[ext.id].enabled : ext.enabled !== false);
    const active = entries.filter(isEnabled);
    const inactive = entries.filter((ext) => !isEnabled(ext));
    this._onCount(active.length);
    const rows = (list) => list.map((ext) => this._rowFactory.card(ext, constraints, errors.get(ext.id) || []));
    this._active.set({ cards: rows(active), emptyText: entries.length === 0 ? 'No extensions installed' : 'No active extensions' });
    if (this._inactive) this._inactive.set({ cards: rows(inactive), emptyText: 'No inactive extensions' });
  }

  async _constraints() {
    try {
      return (await window.ipcBridge.invoke(ExtensionsListView.CONSTRAINTS_CHANNEL)) || {};
    } catch (e) {
      console.warn('UISlotManager: failed to fetch toggle constraints:', e.message);
      return {};
    }
  }

  async _errors() {
    const byId = new Map();
    try {
      const errs = await window.ipcBridge.invoke(ExtensionsListView.ERRORS_CHANNEL);
      for (const err of (Array.isArray(errs) ? errs : [])) {
        if (!err || !err.extensionId) continue;
        if (!byId.has(err.extensionId)) byId.set(err.extensionId, []);
        byId.get(err.extensionId).push(err);
      }
    } catch (e) {
      console.warn('UISlotManager: failed to fetch extension errors:', e.message);
    }
    return byId;
  }

  _sortedEntries() {
    return this._meta.values().sort((a, b) => {
      if (a.enabled && !b.enabled) return -1;
      if (!a.enabled && b.enabled) return 1;
      return (a.loadOrder || 0) - (b.loadOrder || 0);
    });
  }
}

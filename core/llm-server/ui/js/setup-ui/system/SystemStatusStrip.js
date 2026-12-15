import ResonantView from '../../resonant/ResonantView.js';
import SystemStatus from './SystemStatus.js';

export default class SystemStatusStrip {
  static STORE_KEY = 'luma.setup.sys.open';

  static ITEMS = [
    { key: 'runtimes', label: 'Framework', card: 'cardRuntimes' },
    { key: 'models', label: 'Models', card: 'cardModels' },
    { key: 'grounding', label: 'Vision helper', card: 'cardGrounding' },
  ];

  static IMAGE_ITEMS = [
    { key: 'image-runtimes', label: 'Runtime', card: 'cardImageRuntimes' },
    { key: 'image-models', label: 'Models', card: 'cardImageModels' },
  ];

  static IMAGE_STORE_KEY = 'luma.setup.sys.image.open';

  static MARKUP = '<div class="sys-strip-items" res="items" res-use="sysItem" res-container></div>';

  static ITEM = '<button type="button" class="sys-item" res-style="open ? \'is-open\' : \'\'" res-onclick="res.toggle" '
    + 'res-attr="{ \'data-sys-item\': key, \'data-tone\': tone, \'aria-controls\': card, \'aria-expanded\': open ? \'true\' : \'false\', title: title }">'
    + '<span class="sys-label" res-prop="label"></span><span class="sys-value" data-sys-value res-prop="value"></span></button>';

  static PENDING = { tone: 'pending', value: 'Checking…', title: '' };

  constructor({ doc = document, win = window, rootId = 'systemStrip', items = SystemStatusStrip.ITEMS, storeKey = SystemStatusStrip.STORE_KEY } = {}) {
    this._doc = doc;
    this._win = win;
    this._rootId = rootId;
    this._items = items;
    this._storeKey = storeKey;
    this._status = new Map();
    this._opened = this._load();
    this._session = new Set();
    this._root = null;
    this._view = null;
    this._onStatus = (e) => this._set(e.detail);
    this._onUnfold = (e) => this._unfoldCard(e.target);
  }

  start() {
    this._root = this._doc.getElementById(this._rootId);
    if (!this._root) return false;
    for (const item of this._items) {
      const card = this._doc.getElementById(item.card);
      if (card) card.setAttribute('data-sys-fold', item.key);
    }
    this._doc.addEventListener(SystemStatus.EVENT, this._onStatus);
    this._doc.addEventListener(SystemStatus.UNFOLD_EVENT, this._onUnfold);
    this._view = new ResonantView({
      markup: SystemStatusStrip.MARKUP,
      templates: { sysItem: SystemStatusStrip.ITEM },
      state: { items: [] },
      handlers: { toggle: (item) => this._toggle(item.key) },
    }).mount(this._root);
    this._apply();
    return true;
  }

  stop() {
    this._doc.removeEventListener(SystemStatus.EVENT, this._onStatus);
    this._doc.removeEventListener(SystemStatus.UNFOLD_EVENT, this._onUnfold);
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  isOpen(key) {
    const s = this._status.get(key);
    return this._opened.has(key) || this._session.has(key) || SystemStatusStrip.demandsOpen(s);
  }

  static demandsOpen(s) {
    return !!(s && (s.tone === 'attention' || s.tone === 'busy'));
  }

  _owns(key) {
    return this._items.some((i) => i.key === key);
  }

  _set(detail) {
    if (!detail || !detail.key || !this._owns(detail.key)) return;
    const prev = this._status.get(detail.key);
    if (SystemStatusStrip.demandsOpen(prev) && !SystemStatusStrip.demandsOpen(detail)) this._session.add(detail.key);
    if (prev && prev.tone === detail.tone && prev.value === detail.value && prev.title === detail.title) return;
    this._status.set(detail.key, { tone: detail.tone, value: detail.value, title: detail.title || '' });
    this._apply();
  }

  _apply() {
    if (!this._view) return;
    this._view.set({ items: this._items.map((item) => this._itemRow(item)) });
    this._foldCards();
  }

  _itemRow(item) {
    const status = this._status.get(item.key) || SystemStatusStrip.PENDING;
    return { key: item.key, label: item.label, card: item.card, tone: status.tone, value: status.value, title: status.title || null, open: this.isOpen(item.key) };
  }

  _foldCards() {
    for (const item of this._items) {
      const card = this._doc.getElementById(item.card);
      if (card) card.classList.toggle('sys-folded', !this.isOpen(item.key));
    }
  }

  _toggle(key) {
    const s = this._status.get(key);
    if (this.isOpen(key) && !SystemStatusStrip.demandsOpen(s)) {
      this._opened.delete(key);
      this._session.delete(key);
    } else {
      this._opened.add(key);
      this._scrollTo(key);
    }
    this._save();
    this._apply();
  }

  _unfoldCard(card) {
    const key = card && card.getAttribute && card.getAttribute('data-sys-fold');
    if (!key || !this._owns(key) || this.isOpen(key)) return;
    this._session.add(key);
    this._apply();
  }

  _scrollTo(key) {
    const item = this._items.find((i) => i.key === key);
    const card = item && this._doc.getElementById(item.card);
    if (!card || typeof card.scrollIntoView !== 'function') return;
    this._win.requestAnimationFrame(() => card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }

  _load() {
    try {
      const raw = this._win.localStorage.getItem(this._storeKey);
      const list = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(list) ? list : []);
    } catch (_) { return new Set(); }
  }

  _save() {
    try { this._win.localStorage.setItem(this._storeKey, JSON.stringify([...this._opened])); } catch (_) {}
  }
}

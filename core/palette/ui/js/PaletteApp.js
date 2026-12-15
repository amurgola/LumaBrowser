import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import PaletteTemplates from './PaletteTemplates.js';
import DigView from './DigView.js';

export default class PaletteApp {
  static DEBOUNCE_MS = 50;
  static DOUBLE_SHIFT_MS = 400;
  static MAX_HOLD_MS = 350;

  constructor({ api = window.paletteAPI, doc = document } = {}) {
    this._api = api;
    this._doc = doc;
    this._input = doc.getElementById('input');
    this._seq = 0;
    this._rows = [];
    this._active = 0;
    this._timer = null;
    this._lastShiftUp = 0;
    this._shiftClean = false;
    this._dig = new DigView({ api, onOpen: (item) => this._open(item), onBack: () => this._leaveDig() });
    this._view = new ResonantView({
      templates: PaletteTemplates.TEMPLATES,
      state: { open: false, query: '', entries: [], activeId: null, privateWindow: false, canDig: false, escWord: 'close', ...DigView.initialState() },
      handlers: {
        typed: () => this._queueSearch(),
        scrimDown: () => this._api.close(),
        choose: (row) => this._chooseRow(row),
        hover: (row) => this._hover(row),
        ...this._dig.handlers(),
      },
    });
    this._dig.attach(this._view);
  }

  start() {
    this._view.mount(this._doc.body);
    this._api.onShow((info) => this._onShow(info || {}));
    this._api.onHidden(() => { this._view.state.open = false; });
    this._api.onDigEvent((payload) => this._dig.handle(payload));
    this._doc.addEventListener('keydown', (event) => this._onKey(event), true);
    this._doc.addEventListener('keyup', (event) => this._onKeyUp(event), true);
  }

  settled() {
    return this._view.settled();
  }

  _onShow(info) {
    this._dig.stop();
    this._view.set({ open: true, privateWindow: !!info.private, query: '', escWord: 'close' });
    this._input.focus();
    this._search();
  }

  _queueSearch() {
    clearTimeout(this._timer);
    if (this._dig.active) this._leaveDig();
    this._timer = setTimeout(() => this._search(), PaletteApp.DEBOUNCE_MS);
  }

  async _search() {
    const seq = ++this._seq;
    const query = this._query();
    let reply = null;
    try { reply = await this._api.search(query); } catch (_) { reply = null; }
    if (seq !== this._seq) return;
    this._render(query, (reply && reply.groups) || []);
  }

  _render(query, groups) {
    const canDig = !!query;
    const entries = PaletteTemplates.entries(groups, { query, canDig });
    this._view.set({ entries, canDig });
    this._rows = this._view.state.entries.filter((entry) => entry.type === 'row' || entry.type === 'dig');
    this._setActive(0, false);
  }

  _setActive(index, scroll = true) {
    if (!this._rows.length) return;
    const previous = this._rows[this._active];
    if (previous) previous.isActive = false;
    this._active = (index + this._rows.length) % this._rows.length;
    const row = this._rows[this._active];
    row.isActive = true;
    this._view.state.activeId = row.rowId;
    if (scroll) this._view.settled().then(() => this._scrollTo(row.rowId));
  }

  _scrollTo(rowId) {
    const element = this._doc.getElementById(rowId);
    if (element && typeof element.scrollIntoView === 'function') element.scrollIntoView({ block: 'nearest' });
  }

  _query() {
    return String(this._view.state.query || '').trim();
  }

  _onKey(event) {
    if (event.key !== 'Shift' || event.ctrlKey || event.altKey || event.metaKey) this._shiftClean = false;
    if (event.key === 'Shift' && !event.repeat) this._shiftDownAt = Date.now();
    if (event.key === 'Escape') { event.preventDefault(); this._escape(); return; }
    if (this._dig.active) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); this._setActive(this._active + 1); return; }
    if (event.key === 'ArrowUp') { event.preventDefault(); this._setActive(this._active - 1); return; }
    if (event.key === 'Enter') { event.preventDefault(); this._choose(this._active); return; }
    if (event.key === 'Tab' && !event.shiftKey && this._query()) { event.preventDefault(); this._enterDig(); }
  }

  _onKeyUp(event) {
    if (event.key !== 'Shift') return;
    const now = Date.now();
    if (!this._shiftDownAt || now - this._shiftDownAt > PaletteApp.MAX_HOLD_MS || event.ctrlKey || event.altKey || event.metaKey) {
      this._shiftClean = false;
      this._shiftDownAt = 0;
      return;
    }
    this._shiftDownAt = 0;
    if (this._shiftClean && now - this._lastShiftUp <= PaletteApp.DOUBLE_SHIFT_MS) {
      this._shiftClean = false;
      this._api.close();
      return;
    }
    this._lastShiftUp = now;
    this._shiftClean = true;
  }

  _escape() {
    if (this._dig.active) { this._leaveDig(); return; }
    if (this._view.state.query) { this._view.state.query = ''; this._search(); return; }
    this._api.close();
  }

  _chooseRow(row) {
    if (row.source) this._dig.openSource(row);
    else this._choose(row.index);
  }

  _choose(index) {
    const row = this._rows[index];
    if (!row) return;
    if (row.type === 'dig') this._enterDig();
    else this._open(row.result);
  }

  _open(item) {
    this._dig.stop();
    this._view.state.escWord = 'close';
    this._api.open(ResonantView.plain(item));
  }

  _enterDig() {
    const query = this._query();
    if (!query) return;
    this._dig.start(query);
    this._view.state.escWord = 'back';
  }

  _leaveDig() {
    this._dig.stop();
    this._view.state.escWord = 'close';
    this._input.focus();
  }

  _hover(row) {
    if (!row.source && row.index !== this._active) this._setActive(row.index, false);
  }
}

import PaletteTemplates from './PaletteTemplates.js';

export default class DigView {
  static TAG = /\[([SCD]\d{1,2})\]/g;

  static WAITING = 'Looking through your settings, chats and the docs...';
  static NO_ANSWER = 'No answer came back.';
  static NO_MODEL = 'No chat model is set up yet, so there is nothing to answer with. The places below matched your words; Continue in chat opens the chat to pick a model.';

  static initialState() {
    return { digging: false, digQuery: '', answer: [], answerState: '', sources: [] };
  }

  constructor({ api, onOpen, onBack }) {
    this._api = api;
    this._onOpen = onOpen;
    this._onBack = onBack;
    this._view = null;
    this._chips = new Map();
    this._text = '';
    this.query = '';
    this.active = false;
  }

  attach(view) {
    this._view = view;
  }

  handlers() {
    return {
      cite: (part) => this._openTag(part.tag),
      digChat: () => this._api.continueInChat(this.query),
      digBack: () => this._onBack(),
    };
  }

  start(query) {
    this.query = query;
    this.active = true;
    this._text = '';
    this._chips = new Map();
    this._view.set({ digging: true, digQuery: query, answer: DigView._plain(DigView.WAITING), answerState: 'is-waiting', sources: [] });
    this._api.dig(query);
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    this._view.set({ digging: false });
    this._api.digAbort();
  }

  handle(payload) {
    if (!this.active || !payload) return;
    if (payload.type === 'context') this._context(payload.chips || []);
    else if (payload.type === 'delta') { this._text += payload.text || ''; this._paint(false); }
    else if (payload.type === 'done') { this._text = payload.text || this._text; this._paint(true); }
    else if (payload.type === 'error') this._error(payload);
  }

  openSource(row) {
    this._onOpen(row.result);
  }

  _context(chips) {
    for (const chip of chips) this._chips.set(chip.tag, chip.item);
    if (!chips.length) return;
    this._view.set({
      sources: chips.map((chip, index) => PaletteTemplates.row(chip.item, { index: `src-${index}`, rowId: `pal-row-src-${index}`, key: `src:${chip.tag}`, source: true })),
    });
  }

  _paint(done) {
    const parts = this._parts(done);
    this._view.set({ answerState: '', answer: parts.length || !done ? parts : DigView._plain(DigView.NO_ANSWER) });
  }

  _parts(done) {
    const parts = [];
    const push = (part) => parts.push({ key: `part-${parts.length}`, text: '', tag: '', label: '', ...part });
    let at = 0;
    for (const match of this._text.matchAll(DigView.TAG)) {
      const [whole, tag] = match;
      if (match.index > at) push({ type: 'text', text: this._text.slice(at, match.index) });
      at = match.index + whole.length;
      const item = this._chips.get(tag);
      if (tag[0] === 'D') continue;
      if (item) push({ type: 'cite', tag, label: `Open ${item.title}` });
      else if (!done) push({ type: 'text', text: whole });
    }
    if (at < this._text.length) push({ type: 'text', text: this._text.slice(at) });
    return parts;
  }

  _error(payload) {
    const text = payload.noModel ? DigView.NO_MODEL : `The model could not answer: ${payload.message || 'unknown error'}`;
    this._view.set({ answerState: 'is-error', answer: DigView._plain(text) });
  }

  _openTag(tag) {
    const item = this._chips.get(tag);
    if (item) this._onOpen(item);
  }

  static _plain(text) {
    return [{ key: 'part-0', type: 'text', text, tag: '', label: '' }];
  }
}

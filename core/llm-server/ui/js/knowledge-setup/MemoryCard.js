import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';
import CardHead from '../setup-ui/CardHead.js';

export default class MemoryCard {
  static INTRO = '<p class="luma-muted">Short facts you want remembered across chats. Nothing is saved on its own: '
    + 'add an entry here, or ask a chat to remember something. Memory is off until you turn it on: per chat with '
    + '"Use memory in this chat" in the gear beside the message box, per agent in its settings. Everyone else, '
    + 'people you share with included, neither reads nor writes it.</p>';

  static ADD = '<form class="kn-add" res-onsubmit="res.add">'
    + '<input class="luma-field-input" name="memory" type="text" res="draft" aria-label="New memory" '
    + 'placeholder="I write Python 3.12 and prefer type hints" />'
    + '<button type="submit" class="luma-btn primary">Add</button></form>';

  static CLEAR = '<div class="kn-foot" res-display="rows.length > 1">'
    + UiParts.button({ label: 'Clear all…', on: 'askClear', tone: 'danger', small: true, display: '!confirming' })
    + '<span class="kn-confirm" res-display="confirming"><span res="confirmText"></span>'
    + UiParts.button({ label: 'Delete all', on: 'clear', tone: 'danger', small: true })
    + UiParts.button({ label: 'Cancel', on: 'cancelClear', small: true })
    + '</span></div>';

  static MARKUP = MemoryCard.INTRO + MemoryCard.ADD
    + '<div class="luma-form-err" res="error" res-display="error"></div>'
    + '<div class="luma-muted kn-inview" res="inViewText" res-display="inViewText"></div>'
    + '<div class="luma-list kn-list" res="rows" res-use="knMemory" res-use-by="mode" res-empty="knNoMemory" res-container></div>'
    + MemoryCard.CLEAR;

  static ENTRY = '<div class="kn-row kn-row--memory">'
    + '<span class="kn-row-body"><span class="kn-row-text" res-prop="text"></span>'
    + '<span class="kn-row-meta" res-prop="metaText"></span></span>'
    + UiParts.button({ label: 'Edit', on: 'edit', small: true })
    + UiParts.button({ label: 'Delete', on: 'remove', tone: 'danger', small: true })
    + '</div>';

  static ENTRY_EDIT = '<div class="kn-row kn-row--memory">'
    + '<textarea class="luma-field-textarea kn-row-edit" rows="3" aria-label="Memory text" res-prop="draftText"></textarea>'
    + UiParts.button({ label: 'Save', on: 'save', tone: 'primary', small: true })
    + UiParts.button({ label: 'Cancel', on: 'cancelEdit', small: true })
    + '</div>';

  static TEMPLATES = {
    knMemory: MemoryCard.ENTRY,
    'knMemory:edit': MemoryCard.ENTRY_EDIT,
    knNoMemory: UiParts.empty('Nothing is saved yet.'),
  };

  static ORIGIN_TEXT = { user: 'added by you', assistant: 'saved in a chat when you asked' };

  constructor({ api, doc = document }) {
    this._api = api;
    this._doc = doc;
    this._head = new CardHead(doc, 'chatMemoryPill');
    this._view = null;
  }

  open() {
    if (!this._view) this._mount();
    return this.refresh();
  }

  async refresh() {
    if (!this._view) return;
    const reply = await this._api.list();
    const memories = (reply && reply.success && reply.memories) || [];
    this._view.set({
      rows: memories.map((memory) => MemoryCard._row(memory)),
      inViewText: MemoryCard._inViewText(reply ? reply.inView : 0, memories.length),
      confirming: false,
      confirmText: 'Delete all ' + memories.length + ' entries? This cannot be undone.',
    });
    this._head.pill(memories.length ? MemoryCard._plural(memories.length, 'entry', 'entries') : 'Empty');
  }

  settled() {
    this._head.flush();
    this._view.flush();
    return this._view.settled();
  }

  _mount() {
    const body = this._doc.getElementById('chatMemoryBody');
    body.className = '';
    body.textContent = '';
    this._view = new ResonantView({
      markup: MemoryCard.MARKUP,
      templates: MemoryCard.TEMPLATES,
      state: { rows: [], draft: '', error: '', inViewText: '', confirming: false, confirmText: '' },
      handlers: this._handlers(),
    }).mount(body);
  }

  _handlers() {
    return {
      add: (_none, event) => { event.preventDefault(); return this._add(); },
      edit: (row) => { row.draftText = row.text; row.mode = 'edit'; },
      cancelEdit: (row) => { row.mode = 'view'; },
      save: (row) => this._change(() => this._api.update(row.id, row.draftText)),
      remove: (row) => this._change(() => this._api.remove(row.id)),
      askClear: () => { this._view.state.confirming = true; },
      cancelClear: () => { this._view.state.confirming = false; },
      clear: () => this._change(() => this._api.clear()),
    };
  }

  async _add() {
    const saved = await this._change(() => this._api.add(this._view.state.draft));
    if (saved) this._view.state.draft = '';
  }

  async _change(run) {
    let reply;
    try { reply = await run(); } catch (err) { reply = { success: false, error: err && err.message }; }
    const ok = !!(reply && reply.success);
    this._view.state.error = ok ? '' : ((reply && reply.error) || 'That did not work.');
    if (ok) await this.refresh();
    return ok;
  }

  static _row(memory) {
    const date = memory.created ? new Date(memory.created).toISOString().slice(0, 10) : '';
    const origin = MemoryCard.ORIGIN_TEXT[memory.origin] || MemoryCard.ORIGIN_TEXT.user;
    return { key: String(memory.id), id: memory.id, mode: 'view', text: memory.text, metaText: [date, origin].filter(Boolean).join(' · '), draftText: memory.text };
  }

  static _inViewText(inView, total) {
    if (!total || inView >= total) return '';
    return 'A chat is shown the newest ' + inView + ' of ' + total + ' entries outright and searches the rest when it needs them.';
  }

  static _plural(count, one, many) {
    return count + ' ' + (count === 1 ? one : many);
  }
}

import EditorFeature from '/llm-ui/js/editor/EditorFeature.js';
import CaretMenu from '/llm-ui/js/dom/CaretMenu.js';
import Wikilinks from './Wikilinks.js';

const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const NOTE = `<svg viewBox="0 0 24 24" ${STROKE}><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>`;
const NEW_NOTE = `<svg viewBox="0 0 24 24" ${STROKE}><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M12 11v6M9 14h6"/></svg>`;
const GAP_PX = 4;

export default class WikilinkFeature extends EditorFeature {
  static ID = 'notes.wikilinks';

  constructor({ search }) {
    super();
    this._search = search;
    this._trigger = null;
    this._sequence = 0;
    this._dismissedAt = -1;
    this._followed = '';
  }

  attach(editor) {
    super.attach(editor);
    this._menu = new CaretMenu(editor.host, { className: 'pe-mention-menu nt-link-menu', onPick: (item) => this._pick(item) });
  }

  detach() {
    this.close();
  }

  onInput() {
    this._follow();
  }

  onSelection() {
    this._follow();
  }

  onBlur() {
    this.close();
  }

  dismiss() {
    this.close();
  }

  holdsCursor() {
    return this._menu.isOpen();
  }

  onKey(event) {
    if (!this._menu.isOpen()) return false;
    if (event.key === 'Escape') {
      this._dismissedAt = this._trigger ? this._trigger.start : -1;
      this.close();
      event.preventDefault();
      return true;
    }
    return this._menu.onKey(event);
  }

  close() {
    this._sequence += 1;
    this._followed = '';
    this._trigger = null;
    this._menu.close();
  }

  async _follow() {
    const surface = this.editor.surface;
    const { start, end } = surface.selection;
    const trigger = start === end ? Wikilinks.openAt(surface.text, start) : null;
    if (!trigger || trigger.start === this._dismissedAt) { this.close(); return; }
    this._dismissedAt = -1;
    const key = `${trigger.start}:${trigger.query}`;
    if (key === this._followed) return;
    this._followed = key;
    const sequence = ++this._sequence;
    let found = [];
    try { found = (await this._search(trigger.query.trim())) || []; } catch (_) {}
    if (sequence !== this._sequence) return;
    const rows = WikilinkFeature._rows(found, trigger.query.trim());
    if (!rows.length) { this.close(); return; }
    this._trigger = trigger;
    this._place(this._menu.show(rows), trigger);
  }

  static _rows(found, query) {
    const rows = found.map((note) => ({ icon: NOTE, label: note.title, hint: note.folder || '', title: note.title }));
    const exact = found.some((note) => note.title.toLowerCase() === query.toLowerCase());
    if (query && !exact) rows.push({ icon: NEW_NOTE, label: `New note: ${query}`, hint: '', title: query });
    return rows;
  }

  _place(pop, trigger) {
    const point = this.editor.surface.pointAt(trigger.start);
    const widest = Math.max(0, this.editor.host.clientWidth - pop.offsetWidth - GAP_PX);
    pop.style.left = `${Math.round(Math.min(Math.max(GAP_PX, point.left), widest))}px`;
    pop.style.top = `${Math.round(point.top + point.height + GAP_PX)}px`;
  }

  _pick(item) {
    const trigger = this._trigger;
    if (!trigger) return;
    this.close();
    const surface = this.editor.surface;
    let end = surface.selection.start;
    if (surface.text.slice(end, end + 2) === ']]') end += 2;
    this.editor.replace(trigger.start, end, `[[${item.title}]]`, { source: 'wikilink', label: 'Link' });
  }
}

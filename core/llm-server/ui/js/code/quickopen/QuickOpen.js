import ResonantView from '../../resonant/ResonantView.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';
import WorkspacePath from '../WorkspacePath.js';
import FuzzyPath from './FuzzyPath.js';

export default class QuickOpen {
  static LINE_SUFFIX = /^(.*?):(\d+)$/;

  static MARKUP = '<div class="ce-quick-backdrop" res-onmousedown="res.backdrop"><div class="ce-quick-box" res-onkeydown="res.key">'
    + '<input class="ce-quick-input" type="text" spellcheck="false" autocomplete="off" aria-label="Go to file" '
    + 'placeholder="Go to file (name:42 opens it at line 42)" res="query" res-oninput="res.typed">'
    + '<div class="ce-quick-list" res="rows" res-use="quickRow" res-container></div>'
    + '<div class="ce-quick-note" res="note" res-display="note"></div></div></div>';

  static ROW = '<div class="ce-quick-row" res-style="active ? \'ce-quick-row--active\' : \'\'" res-onclick="res.pick" '
    + 'res-attr="{ \'data-path\': path, title: path }"><span class="ce-quick-name" res-prop="name" res-format="marked"></span>'
    + '<span class="ce-quick-dir" res-prop="dir"></span></div>';

  constructor(host, { listFiles, recentPaths, onPick, setShown, onClose = () => {} }) {
    this._listFiles = listFiles;
    this._recentPaths = recentPaths;
    this._onPick = onPick;
    this._setShown = setShown;
    this._onClose = onClose;
    this._files = null;
    this._truncated = false;
    this._error = '';
    this.isOpen = false;
    this._view = new ResonantView({
      markup: QuickOpen.MARKUP,
      templates: { quickRow: QuickOpen.ROW },
      state: { query: '', rows: [], note: '' },
      handlers: this._handlers(),
      transforms: { marked: (name, row) => QuickOpen._markedHtml(String(name), row.marks) },
    }).mount(host);
    this._input = host.querySelector('.ce-quick-input');
    this._list = host.querySelector('.ce-quick-list');
  }

  open() {
    this.isOpen = true;
    this._setShown(true);
    this._view.set({ query: '' });
    this._draw();
    this._input.focus();
    this._load();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this._setShown(false);
    this._onClose();
  }

  forget() {
    this._files = null;
    this._truncated = false;
    this._error = '';
  }

  _handlers() {
    return {
      typed: () => this._draw(),
      key: (row, event) => this._onKey(event),
      pick: (row) => this._pick(row.path),
      backdrop: (row, event) => { if (event.target === event.currentTarget) this.close(); },
    };
  }

  async _load() {
    const reply = await this._listFiles();
    if (reply && reply.success) {
      this._files = reply.files || [];
      this._truncated = !!reply.truncated;
      this._error = '';
    } else {
      this._error = (reply && reply.error) || 'Could not list the folder.';
    }
    if (this.isOpen) this._draw();
  }

  _draw() {
    const { text } = QuickOpen._parse(this._view.state.query);
    const hits = FuzzyPath.rank(this._candidates(text), text);
    this._view.set({ rows: hits.map((hit, index) => QuickOpen._row(hit, index === 0)), note: this._note(hits.length) }).flush();
    this._list.scrollTop = 0;
  }

  _candidates(text) {
    const files = this._files || [];
    if (text) return files;
    const recent = this._recentPaths();
    return [...recent, ...files.filter((path) => !recent.includes(path))];
  }

  _note(shown) {
    if (this._error) return this._error;
    if (!this._files) return 'Loading files…';
    if (!shown) return 'No matching files.';
    return this._truncated ? `Only the first ${this._files.length.toLocaleString('en-US')} files of this folder are listed.` : '';
  }

  _onKey(event) {
    if (event.key === 'ArrowDown') this._move(1, event);
    else if (event.key === 'ArrowUp') this._move(-1, event);
    else if (event.key === 'Enter') this._pickActive(event);
    else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); this.close(); }
  }

  _move(step, event) {
    event.preventDefault();
    const rows = this._view.state.rows;
    if (!rows.length) return;
    const current = rows.findIndex((row) => row.active);
    const next = (current + step + rows.length) % rows.length;
    if (current >= 0) rows[current].active = false;
    rows[next].active = true;
    this._view.flush();
    const active = this._list.querySelector('.ce-quick-row--active');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
  }

  _pickActive(event) {
    event.preventDefault();
    const active = this._view.state.rows.find((row) => row.active);
    if (active) this._pick(active.path);
  }

  _pick(path) {
    const { line } = QuickOpen._parse(this._view.state.query);
    this.isOpen = false;
    this._setShown(false);
    this._onPick(path, line);
  }

  static _parse(query) {
    const typed = String(query || '').trim();
    const suffix = QuickOpen.LINE_SUFFIX.exec(typed);
    return suffix ? { text: suffix[1], line: Number(suffix[2]) } : { text: typed, line: null };
  }

  static _row({ path, marks }, active) {
    const nameStart = path.lastIndexOf('/') + 1;
    return {
      key: path,
      path,
      name: WorkspacePath.baseName(path),
      dir: WorkspacePath.parentOf(path),
      marks: marks.filter((at) => at >= nameStart).map((at) => at - nameStart).join(','),
      active,
    };
  }

  static _markedHtml(name, marks) {
    const marked = new Set(String(marks || '').split(',').filter(Boolean).map(Number));
    let html = '';
    for (let at = 0; at < name.length; at++) {
      const letter = HtmlEscaper.escape(name[at]);
      html += marked.has(at) ? `<b>${letter}</b>` : letter;
    }
    return html;
  }
}

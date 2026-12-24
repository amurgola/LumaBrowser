import ResonantView from '../../resonant/ResonantView.js';
import CodeIcons from '../CodeIcons.js';
import SearchResults from './SearchResults.js';

export default class SearchView {
  static OPTIONS = [
    { variable: 'matchCase', on: 'toggleCase', face: 'Aa', name: 'Match case' },
    { variable: 'wholeWord', on: 'toggleWord', face: '<u>ab</u>', name: 'Whole word' },
    { variable: 'regex', on: 'toggleRegex', face: '.*', name: 'Regular expression' },
  ];

  static MARKUP = '<div class="ce-search-box"><input class="ce-search-input" type="text" spellcheck="false" autocomplete="off" '
    + 'aria-label="Search in files" placeholder="Search in files" res="text" res-onkeydown="res.key">'
    + '<div class="ce-search-opts">' + SearchView.OPTIONS.map((option) => SearchView._option(option)).join('') + '</div></div>'
    + '<div class="ce-search-note" res="note" res-display="note" res-style="noteKind ? \'ce-search-note--\' + noteKind : \'\'"></div>'
    + '<div class="ce-search-results" res="rows" res-use="searchRow" res-use-by="kind" res-container></div>';

  static FILE_ROW = '<div class="ce-search-file" res-onclick="res.fold" res-attr="{ \'data-path\': path, title: path }">'
    + `<span class="ce-tw" res-style="open ? 'ce-tw--open' : ''">${CodeIcons.CHEVRON}</span>`
    + '<span class="ce-search-name" res-prop="name"></span><span class="ce-search-dir" res-prop="dir"></span>'
    + '<span class="ce-search-count" res-prop="count"></span></div>';

  static MATCH_ROW = '<div class="ce-search-match" res-onclick="res.open" res-attr="{ \'data-path\': path, \'data-line\': line }">'
    + '<span class="ce-search-line" res-prop="lineText"></span><span class="ce-search-text"><span res-prop="before"></span>'
    + '<mark res-prop="hit"></mark><span res-prop="after"></span></span></div>';

  constructor(host, { search, onOpen }) {
    this._search = search;
    this._onOpen = onOpen;
    this._matches = [];
    this._truncated = false;
    this._collapsed = new Set();
    this._latest = 0;
    this._view = new ResonantView({
      markup: SearchView.MARKUP,
      templates: { 'searchRow:file': SearchView.FILE_ROW, 'searchRow:match': SearchView.MATCH_ROW },
      state: { text: '', matchCase: false, wholeWord: false, regex: false, note: '', noteKind: '', rows: [] },
      handlers: this._handlers(),
    }).mount(host);
    this._input = host.querySelector('.ce-search-input');
  }

  focus(seed) {
    if (seed) this._view.set({ text: seed }).flush();
    this._input.focus();
    this._input.select();
  }

  forget() {
    this._latest += 1;
    this._matches = [];
    this._truncated = false;
    this._collapsed.clear();
    this._view.set({ rows: [], note: '', noteKind: '' });
  }

  async run() {
    const state = this._view.state;
    const query = { text: String(state.text || ''), matchCase: !!state.matchCase, wholeWord: !!state.wholeWord, regex: !!state.regex };
    if (!query.text) { this.forget(); return; }
    const ticket = ++this._latest;
    this._view.set({ note: 'Searching…', noteKind: '' });
    const reply = await this._search(query);
    if (ticket !== this._latest) return;
    if (!reply || !reply.success) { this._showFailure(reply); return; }
    this._matches = reply.matches || [];
    this._truncated = !!reply.truncated;
    this._collapsed.clear();
    this._draw();
  }

  _handlers() {
    const toggle = (variable) => () => { this._view.state[variable] = !this._view.state[variable]; this.run(); };
    return {
      key: (row, event) => { if (event.key === 'Enter') { event.preventDefault(); this.run(); } },
      toggleCase: toggle('matchCase'),
      toggleWord: toggle('wholeWord'),
      toggleRegex: toggle('regex'),
      fold: (row) => this._fold(row.path),
      open: (row) => this._onOpen(row.path, row.line, row.column, row.length),
    };
  }

  _fold(path) {
    if (this._collapsed.has(path)) this._collapsed.delete(path);
    else this._collapsed.add(path);
    this._draw();
  }

  _draw() {
    this._view.set({
      rows: SearchResults.rows(this._matches, this._collapsed),
      note: SearchResults.summary(this._matches, this._truncated),
      noteKind: '',
    });
  }

  _showFailure(reply) {
    this._matches = [];
    this._view.set({ rows: [], note: (reply && reply.error) || 'The search failed.', noteKind: 'error' });
  }

  static _option({ variable, on, face, name }) {
    return `<button type="button" class="ce-search-opt" title="${name}" aria-label="${name}" res-onclick="res.${on}" `
      + `res-style="${variable} ? 'active' : ''" res-attr="{ 'aria-pressed': ${variable} ? 'true' : 'false' }">${face}</button>`;
  }
}

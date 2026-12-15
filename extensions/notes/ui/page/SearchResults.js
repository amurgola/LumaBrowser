export default class SearchResults {
  static DELAY_MS = 200;
  static STATE = { searchQuery: '', searching: false, searchRows: [], noMatches: false };

  constructor(view, options) {
    this._view = view;
    this._options = options;
    this._timer = null;
    this._sequence = 0;
    view.onChange('searchQuery', () => this._searchSoon());
  }

  clear() {
    this._view.set({ searchQuery: '' }).flush();
    this._searchSoon();
  }

  stop() {
    clearTimeout(this._timer);
  }

  _searchSoon() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this._search(), this._options.delayMs != null ? this._options.delayMs : SearchResults.DELAY_MS);
  }

  async _search() {
    const query = this._view.state.searchQuery.trim();
    const sequence = ++this._sequence;
    if (!query) { this._show(false, []); return; }
    let found = [];
    try { found = await this._options.search(query); } catch (_) {}
    if (sequence === this._sequence) this._show(true, found);
  }

  _show(searching, found) {
    this._view.set({
      searching,
      searchRows: found.map((note) => ({ path: note.path, title: note.title, detail: note.snippet || note.folder || '' })),
      noMatches: searching && !found.length,
    }).flush();
  }
}

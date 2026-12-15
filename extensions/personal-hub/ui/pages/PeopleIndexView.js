import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import PeopleTemplates from './PeopleTemplates.js';

export default class PeopleIndexView {
  static SEARCH_DEBOUNCE_MS = 250;
  static ALL = '';

  static MARKUP = '<div class="hub-pp-search">'
    + '<input type="search" class="hub-pp-input" placeholder="Find a person, address or relation" aria-label="Find a person" '
    + 'res="query" res-oninput="res.typed">'
    + '<select class="hub-pp-select" aria-label="Only one context" res="context" res-options="contextOptions" '
    + 'res-attr="{ hidden: oneContext }" res-onchange="res.pickContext"></select></div>'
    + '<div class="hub-pp-list" role="list" res="rows" res-use="indexRow" res-use-by="kind" res-container></div>';

  static TEMPLATES = {
    indexRow: '<button class="hub-pp-row" role="listitem" res-style="on ? \'is-on\' : \'\'" '
      + 'res-attr="{ \'aria-current\': on ? \'true\' : null, \'data-open\': openKey }" res-onclick="res.openRow">'
      + `${PeopleTemplates.SWATCH}<span class="hub-pp-row-main"><span class="hub-pp-row-name" res-prop="name"></span>`
      + '<span class="hub-pp-row-meta" res-prop="meta" res-display="meta"></span></span></button>',
    'indexRow:group': '<div class="hub-pp-group" res-prop="text"></div>',
    'indexRow:empty': '<div class="hub-pp-empty" res-prop="text"></div>',
  };

  constructor(page) {
    this._page = page;
    this._timer = null;
    this._index = null;
    this._selected = null;
    this._view = new ResonantView({
      markup: PeopleIndexView.MARKUP,
      templates: PeopleIndexView.TEMPLATES,
      state: { query: '', context: PeopleIndexView.ALL, contextOptions: [], oneContext: true, rows: [] },
      handlers: {
        typed: () => this._typed(),
        pickContext: () => this._paint(),
        openRow: (row) => this._page.open({ ...row.target }),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  dispose() {
    clearTimeout(this._timer);
  }

  update(index, selected) {
    this._index = index;
    this._selected = selected;
    this._paint();
  }

  _typed() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this._page.search(String(this._view.state.query || '').trim()), PeopleIndexView.SEARCH_DEBOUNCE_MS);
  }

  _paint() {
    if (!this._index) return;
    const contextOptions = [{ value: PeopleIndexView.ALL, label: 'Every context' }, ...this._index.contexts.map((c) => ({ value: c.id, label: c.name }))];
    const context = contextOptions.some((o) => o.value === this._view.state.context) ? this._view.state.context : PeopleIndexView.ALL;
    this._view.set({ contextOptions, context, oneContext: this._index.contexts.length < 2, rows: this._rows(context) });
  }

  _rows(context) {
    const { people, contexts, toSort } = this._index;
    const shown = people.filter((p) => !context || p.contextIds.includes(context) || p.describedContextId === context || p.seenIn.includes(context));
    const rows = [];
    if (toSort.suggestions.length || toSort.unseen.length) rows.push(this._row({ type: 'sort', id: 'sort' }, 'To sort', 'Seen but not placed yet'));
    rows.push({ key: 'group:people', kind: 'group', text: 'People' });
    for (const person of shown) rows.push(this._row({ type: 'person', id: person.id }, person.name, PeopleIndexView._meta(person, contexts)));
    if (!shown.length) rows.push({ key: 'empty:people', kind: 'empty', text: this._emptyText(context) });
    rows.push({ key: 'group:contexts', kind: 'group', text: 'Contexts' });
    for (const c of contexts) rows.push(this._row({ type: 'context', id: c.id }, c.name, '', c.color));
    if (!contexts.length) rows.push({ key: 'empty:contexts', kind: 'empty', text: 'No contexts yet; name them in the Hub settings.' });
    return rows;
  }

  _emptyText(context) {
    if (String(this._view.state.query || '').trim()) return 'Nobody matches.';
    return context ? 'Nobody is tied to or seen in this context yet.' : 'Nobody confirmed yet. People the Hub has seen are under To sort.';
  }

  static _meta(person, contexts) {
    const primary = contexts.find((c) => c.id === person.primaryContextId);
    return [person.role, primary ? primary.name : ''].filter(Boolean).join(', ') || person.apps.join(', ');
  }

  _row(target, name, meta, color = '') {
    const openKey = `${target.type}:${target.id}`;
    const on = !!this._selected && this._selected.type === target.type && this._selected.id === target.id;
    return { key: openKey, kind: 'row', openKey, target, name, meta, color: color || '', on };
  }
}

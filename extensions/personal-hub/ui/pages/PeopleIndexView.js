import WidgetDom from '../widgets/WidgetDom.js';

export default class PeopleIndexView {
  static SEARCH_DEBOUNCE_MS = 250;
  static ALL = '';

  constructor(page) {
    this._page = page;
    this._context = PeopleIndexView.ALL;
    this._timer = null;
    this._search = WidgetDom.el('input', {
      type: 'search', class: 'hub-pp-input', placeholder: 'Find a person, address or relation', 'aria-label': 'Find a person',
      on: { input: () => { clearTimeout(this._timer); this._timer = setTimeout(() => this._page.search(this._search.value.trim()), PeopleIndexView.SEARCH_DEBOUNCE_MS); } },
    });
    this._filter = WidgetDom.el('select', { class: 'hub-pp-select', 'aria-label': 'Only one context', on: { change: () => { this._context = this._filter.value; this.paint(); } } });
    this._list = WidgetDom.el('div', { class: 'hub-pp-list', role: 'list' });
    this._root = WidgetDom.el('aside', { class: 'hub-pp-index' }, [WidgetDom.el('div', { class: 'hub-pp-search' }, [this._search, this._filter]), this._list]);
    this._index = null;
    this._selected = null;
  }

  element() {
    return this._root;
  }

  dispose() {
    clearTimeout(this._timer);
  }

  update(index, selected) {
    this._index = index;
    this._selected = selected;
    this.paint();
  }

  paint() {
    if (!this._index) return;
    this._paintFilter();
    const { people, contexts, toSort } = this._index;
    const shown = people.filter((p) => !this._context || p.contextIds.includes(this._context) || p.describedContextId === this._context || p.seenIn.includes(this._context));
    this._list.innerHTML = '';
    if (toSort.suggestions.length || toSort.unseen.length) this._list.appendChild(this._row({ type: 'sort', id: 'sort' }, 'To sort', 'Seen but not placed yet'));
    this._list.appendChild(WidgetDom.el('div', { class: 'hub-pp-group', text: 'People' }));
    for (const person of shown) this._list.appendChild(this._row({ type: 'person', id: person.id }, person.name, this._meta(person, contexts)));
    if (!shown.length) this._list.appendChild(WidgetDom.el('div', { class: 'hub-pp-empty', text: this._emptyText() }));
    this._list.appendChild(WidgetDom.el('div', { class: 'hub-pp-group', text: 'Contexts' }));
    for (const context of contexts) this._list.appendChild(this._row({ type: 'context', id: context.id }, context.name, '', context.color));
    if (!contexts.length) this._list.appendChild(WidgetDom.el('div', { class: 'hub-pp-empty', text: 'No contexts yet; name them in the Hub settings.' }));
  }

  _paintFilter() {
    const options = [{ id: PeopleIndexView.ALL, name: 'Every context' }, ...this._index.contexts];
    if (!options.some((o) => o.id === this._context)) this._context = PeopleIndexView.ALL;
    this._filter.innerHTML = '';
    for (const o of options) this._filter.appendChild(WidgetDom.el('option', { value: o.id, text: o.name, selected: o.id === this._context }));
    this._filter.hidden = this._index.contexts.length < 2;
  }

  _emptyText() {
    if (this._search.value.trim()) return 'Nobody matches.';
    return this._context ? 'Nobody is tied to or seen in this context yet.' : 'Nobody confirmed yet. People the Hub has seen are under To sort.';
  }

  _meta(person, contexts) {
    const primary = contexts.find((c) => c.id === person.primaryContextId);
    return [person.role, primary ? primary.name : ''].filter(Boolean).join(', ') || person.apps.join(', ');
  }

  _row(target, name, meta, color = null) {
    const on = !!this._selected && this._selected.type === target.type && this._selected.id === target.id;
    return WidgetDom.el('button', { class: `hub-pp-row${on ? ' is-on' : ''}`, role: 'listitem', 'aria-current': on ? 'true' : null, data: { open: `${target.type}:${target.id}` }, on: { click: () => this._page.open(target) } }, [
      color ? WidgetDom.el('span', { class: 'hub-pp-swatch', style: `background:${color}` }) : null,
      WidgetDom.el('span', { class: 'hub-pp-row-main' }, [
        WidgetDom.el('span', { class: 'hub-pp-row-name', text: name }),
        meta ? WidgetDom.el('span', { class: 'hub-pp-row-meta', text: meta }) : null,
      ]),
    ]);
  }
}

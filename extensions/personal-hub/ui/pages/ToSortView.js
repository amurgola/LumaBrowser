import WidgetDom from '../widgets/WidgetDom.js';

export default class ToSortView {
  constructor(page) {
    this._page = page;
  }

  element(toSort) {
    return WidgetDom.el('div', { class: 'hub-pp-view' }, [
      WidgetDom.el('h2', { class: 'hub-pp-name', text: 'To sort' }),
      WidgetDom.el('div', { class: 'hub-pp-sub', text: 'People the Hub has seen but you have not placed, and contacts that may be one person.' }),
      toSort.suggestions.length ? this._section('Maybe the same person', toSort.suggestions.map((pair) => this._pair(pair))) : null,
      this._section('Seen, not sorted', toSort.unseen.length
        ? [...toSort.unseen.map((person) => this._unseen(person)), ToSortView._more(toSort.unseenMore)]
        : [WidgetDom.el('div', { class: 'hub-pp-empty', style: 'padding-left:0', text: 'Everyone seen so far is sorted.' })]),
    ]);
  }

  static _more(count) {
    if (!count) return null;
    const who = count === 1 ? 'One other person was' : `${count} others were`;
    return WidgetDom.el('div', { class: 'hub-pp-note', style: 'padding:var(--space-2) 0', text: `${who} seen less often. Search above to find anyone by name or address.` });
  }

  _section(title, rows) {
    return WidgetDom.el('section', { class: 'hub-pp-section' }, [WidgetDom.el('h3', { class: 'hub-pp-section-title', text: title, style: 'margin-bottom:var(--space-2)' }), ...rows]);
  }

  _pair(pair) {
    return WidgetDom.el('div', { class: 'hub-pp-line', data: { pair: `${pair.a.id}|${pair.b.id}` } }, [
      WidgetDom.el('div', { class: 'hub-pp-grow' }, [this._evidence(pair.a), this._evidence(pair.b)]),
      WidgetDom.el('button', { class: 'hub-btn', text: 'Same person', on: { click: () => this._page.act(() => this._page.call('mergeContacts', pair.a.id, pair.b.id), 'Merged. You can undo it on their page.') } }),
      WidgetDom.el('button', { class: 'hub-btn', text: 'Different people', on: { click: () => this._page.act(() => this._page.call('keepContactsApart', pair.a.id, pair.b.id), 'Kept apart.') } }),
    ]);
  }

  _evidence(person) {
    return WidgetDom.el('div', { class: 'hub-pp-identity' }, [
      WidgetDom.el('button', { class: 'hub-pp-link', text: person.name, style: 'text-align:left', on: { click: () => this._page.open({ type: 'person', id: person.id }) } }),
      WidgetDom.el('span', { class: 'hub-pp-identity-meta', text: ToSortView._seen(person) }),
    ]);
  }

  _unseen(person) {
    return WidgetDom.el('div', { class: 'hub-pp-line', data: { unseen: person.id } }, [
      WidgetDom.el('div', { class: 'hub-pp-grow' }, [this._evidence(person)]),
      WidgetDom.el('button', { class: 'hub-row-action', text: 'Confirm', title: 'You know who this is', on: { click: () => this._page.act(() => this._page.call('confirmContact', person.id), 'Confirmed.') } }),
    ]);
  }

  static _seen(person) {
    return [person.where, `${person.count} message${person.count === 1 ? '' : 's'}`, person.lastAt ? `last ${WidgetDom.relativeTime(person.lastAt)}` : ''].filter(Boolean).join('. ');
  }
}

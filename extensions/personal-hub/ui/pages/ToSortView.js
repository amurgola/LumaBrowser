import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import WidgetDom from '../widgets/WidgetDom.js';

export default class ToSortView {
  static MARKUP = '<div class="hub-pp-view"><h2 class="hub-pp-name">To sort</h2>'
    + '<div class="hub-pp-sub">People the Hub has seen but you have not placed, and contacts that may be one person.</div>'
    + '<section class="hub-pp-section" res-display="pairs.length">'
    + '<h3 class="hub-pp-section-title" style="margin-bottom:var(--space-2)">Maybe the same person</h3>'
    + '<div res="pairs" res-use="pair" res-container></div></section>'
    + '<section class="hub-pp-section"><h3 class="hub-pp-section-title" style="margin-bottom:var(--space-2)">Seen, not sorted</h3>'
    + '<div res="seen" res-use="seen" res-use-by="kind" res-container></div></section></div>';

  static TEMPLATES = {
    pair: '<div class="hub-pp-line" res-attr="{ \'data-pair\': id }"><div class="hub-pp-grow" res-prop="people" res-use="evidence"></div>'
      + '<button class="hub-btn" res-onclick="res.merge">Same person</button>'
      + '<button class="hub-btn" res-onclick="res.keepApart">Different people</button></div>',
    seen: '<div class="hub-pp-line" res-attr="{ \'data-unseen\': id }"><div class="hub-pp-grow" res-prop="people" res-use="evidence"></div>'
      + '<button class="hub-row-action" title="You know who this is" res-onclick="res.confirm">Confirm</button></div>',
    'seen:more': '<div class="hub-pp-note" style="padding:var(--space-2) 0" res-prop="text"></div>',
    'seen:empty': '<div class="hub-pp-empty" style="padding-left:0">Everyone seen so far is sorted.</div>',
    evidence: '<div class="hub-pp-identity"><button class="hub-pp-link" style="text-align:left" res-prop="name" res-onclick="res.openPerson"></button>'
      + '<span class="hub-pp-identity-meta" res-prop="seen"></span></div>',
  };

  constructor(page) {
    this._page = page;
    this._view = new ResonantView({
      markup: ToSortView.MARKUP,
      templates: ToSortView.TEMPLATES,
      state: { pairs: [], seen: [] },
      handlers: {
        merge: (pair) => this._page.act(() => this._page.call('mergeContacts', pair.aId, pair.bId), 'Merged. You can undo it on their page.'),
        keepApart: (pair) => this._page.act(() => this._page.call('keepContactsApart', pair.aId, pair.bId), 'Kept apart.'),
        confirm: (row) => this._page.act(() => this._page.call('confirmContact', row.id), 'Confirmed.'),
        openPerson: (person) => this._page.open({ type: 'person', id: person.id }),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  show(toSort) {
    this._view.set({ pairs: toSort.suggestions.map((pair) => ToSortView._pair(pair)), seen: ToSortView._seenRows(toSort) });
  }

  static _pair(pair) {
    const id = `${pair.a.id}|${pair.b.id}`;
    return { key: id, id, aId: pair.a.id, bId: pair.b.id, people: [ToSortView._evidence(pair.a), ToSortView._evidence(pair.b)] };
  }

  static _seenRows(toSort) {
    if (!toSort.unseen.length) return [{ key: 'empty', kind: 'empty' }];
    const rows = toSort.unseen.map((person) => ({ key: person.id, kind: 'person', id: person.id, people: [ToSortView._evidence(person)] }));
    const count = toSort.unseenMore;
    if (!count) return rows;
    const who = count === 1 ? 'One other person was' : `${count} others were`;
    return [...rows, { key: 'more', kind: 'more', text: `${who} seen less often. Search above to find anyone by name or address.` }];
  }

  static _evidence(person) {
    return { key: person.id, id: person.id, name: person.name, seen: ToSortView._seen(person) };
  }

  static _seen(person) {
    return [person.where, `${person.count} message${person.count === 1 ? '' : 's'}`, person.lastAt ? `last ${WidgetDom.relativeTime(person.lastAt)}` : ''].filter(Boolean).join('. ');
  }
}

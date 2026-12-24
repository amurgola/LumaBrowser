import ContactAbout from './ContactAbout.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class PeopleSection extends HubSection {
  static HOST_ID = 'peopleSection';
  static SEARCH_DEBOUNCE_MS = 250;
  static SHOWN = 60;
  static INDENT = 'margin:4px 0 0 26px';

  static MARKUP = `
    <h4 class="luma-section-label">People</h4>
    <div class="luma-field-help">Everyone who has reached you, however they appear. The same address, the same name on one app, or the same full name within one context is treated as one person. The same name on different apps in two contexts is only suggested, because people share names. Summaries use this to know that a Slack name and a mail sender are the same person, and what you record under About tells the assistant who each one is to you. The People tab of the Dashboard also ties each person to their contexts with a role, relates people, and shows what passed with them day by day.</div>
    <div class="ext-mt-8" id="ext-hub-pplSuggestions" res="pairs" res-use="pplPair" res-container></div>
    <div class="ext-form-row-inline ext-mt-8">
      <input type="text" class="luma-field-input" id="ext-hub-pplSearch" placeholder="Find a person, address, app or relation" aria-label="Find a person" res="query" res-oninput="res.search">
      ${UiParts.button({
        label: 'Merge ticked', on: 'merge', small: true, id: 'ext-hub-pplMergeBtn',
        title: 'Tick two or more people who are the same person, then merge them',
      })}
    </div>
    <div class="ext-mt-8" id="ext-hub-pplList" res="people" res-use="pplPerson" res-empty="pplEmpty" res-container></div>`;

  static PAIR = '<div class="ext-form-row-inline ext-mb-8" style="align-items:center">'
    + '<span class="luma-field-help" style="margin:0;flex:1">Same person? <strong res-prop="aName"></strong> (<span res-prop="aWhere"></span>) and '
    + '<strong res-prop="bName"></strong> (<span res-prop="bWhere"></span>)</span>'
    + HubSettingsTemplates.button('Same person', 'same', { action: 'same' })
    + HubSettingsTemplates.button('Different people', 'different', { action: 'different' })
    + '</div>';

  static PERSON = '<div class="ext-hub-person ext-mb-8" res-attr="{ \'data-contact\': item.id }">'
    + '<div class="ext-form-row-inline" style="align-items:center">'
    + '<input type="checkbox" data-field="tick" res-prop="ticked" res-attr="{ \'aria-label\': item.tickLabel }">'
    + '<input type="text" class="luma-field-input" data-field="name" aria-label="Name" style="max-width:260px" res-prop="name" res-onchange="res.rename">'
    + '<span class="luma-field-help" style="margin:0" res-prop="countText"></span>'
    + '<span res-prop="openButton" res-use="pplOpen"></span>'
    + '</div>'
    + `<div class="luma-field-help" data-role="about" style="${PeopleSection.INDENT}" res-prop="aboutText" res-display="aboutText"></div>`
    + `<div style="display:flex;flex-wrap:wrap;gap:6px;${PeopleSection.INDENT}" res-prop="identities" res-use="pplIdentity"></div>`
    + '<div res-prop="about" res-use="pplAbout"></div>'
    + '</div>';

  static OPEN = UiParts.button({
    labelProp: 'label', on: 'toggleProfile', small: true, data: { action: 'toggle-profile' },
    title: 'What the assistant knows about this contact',
    attrs: '\'aria-expanded\': item.open ? \'true\' : \'false\'',
  });

  static IDENTITY = '<span class="luma-badge muted" res-attr="{ \'data-identity\': item.id, title: item.handle }">'
    + '<span res-prop="text"></span><span res-prop="splits" res-use="pplSplit"></span></span>';

  static SPLIT = '<button class="luma-btn luma-btn--sm" data-action="split" title="This is someone else: make it a person of its own" '
    + 'style="margin-left:6px" res-onclick="res.split">Split</button>';

  static ABOUT = '<div data-about-slot res-scope></div>';

  static EMPTY = '<div class="luma-empty luma-empty--plain" res="emptyText"></div>';

  constructor(tab) {
    super(tab);
    this._contacts = [];
    this._kinds = [];
    this._contexts = new Map();
    this._searchTimer = null;
    this._openId = null;
    this._about = new ContactAbout({ call: (...args) => this.call(...args), act: (fn, message) => this.act(fn, message), notify: (message, ok) => this._tab.notify(message, ok) });
  }

  html() {
    return HubSettingsTemplates.host(PeopleSection.HOST_ID);
  }

  bind(container) {
    super.bind(container);
    this._mountView(PeopleSection.HOST_ID, {
      markup: PeopleSection.MARKUP,
      templates: {
        pplPair: PeopleSection.PAIR, pplPerson: PeopleSection.PERSON, pplOpen: PeopleSection.OPEN, pplIdentity: PeopleSection.IDENTITY,
        pplSplit: PeopleSection.SPLIT, pplAbout: PeopleSection.ABOUT, pplEmpty: PeopleSection.EMPTY,
      },
      state: { pairs: [], query: '', people: [], emptyText: '' },
      handlers: {
        search: () => this._searchSoon(),
        merge: () => this._mergeTicked(),
        same: (pair) => this.act(() => this.call('mergeContacts', pair.a, pair.b), 'Merged.'),
        different: (pair) => this.act(() => this.call('keepContactsApart', pair.a, pair.b), 'Kept apart.'),
        rename: (person) => this.act(() => this.call('renameContact', person.id, person.name.trim()), 'Name saved.'),
        toggleProfile: (button) => this._toggleProfile(button.key),
        split: (split) => this.act(() => this.call('splitContactIdentity', split.id), 'Split into a person of its own.'),
      },
    });
  }

  unbind() {
    clearTimeout(this._searchTimer);
    super.unbind();
  }

  focus({ contactId, name = '' } = {}) {
    if (!this._view || !contactId) return;
    this._view.state.query = name;
    this._openId = contactId;
  }

  async load() {
    if (!this._view) return;
    const query = this._view.state.query.trim();
    const [people, contexts] = await Promise.all([this.call('listContacts', { query, limit: PeopleSection.SHOWN }), this.call('listContexts').catch(() => ({}))]);
    this._contacts = people.contacts || [];
    this._kinds = people.kinds || [];
    this._contexts = new Map((contexts.contexts || []).map((c) => [c.id, c.name]));
    this._show(people.suggestions || [], query);
  }


  _show(suggestions, query) {
    if (!this._contacts.some((c) => c.id === this._openId)) this._openId = null;
    this._view.set({
      pairs: suggestions.map((pair) => this._pairRow(pair)),
      people: this._contacts.map((contact) => this._personRow(contact)),
      emptyText: query ? 'Nobody matches.' : 'Nobody yet. People appear here as notifications arrive.',
    });
    this._view.flush();
    this._showAbout();
  }

  _showAbout() {
    const slot = this._view && this._openId ? this.$$('#ext-hub-pplList [data-about-slot]')[0] : null;
    if (!slot) return;
    const contact = this._contacts.find((c) => c.id === this._openId);
    this._about.mount(slot, contact, this._kinds, [...this._contexts].map(([id, name]) => ({ id, name })));
    if (typeof slot.scrollIntoView === 'function') slot.scrollIntoView({ block: 'nearest' });
  }

  _searchSoon() {
    clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(() => { this.load().catch(() => {}); }, PeopleSection.SEARCH_DEBOUNCE_MS);
  }

  _where(identity) {
    return [identity.app, identity.contextId ? this._contexts.get(identity.contextId) || '' : ''].filter(Boolean).join(', ');
  }

  _summaryOf(contact) {
    return [...new Set(contact.identities.map((i) => this._where(i)))].join('; ');
  }

  _pairRow(pair) {
    return {
      key: `${pair.a.id}|${pair.b.id}`, a: pair.a.id, b: pair.b.id,
      aName: pair.a.name, aWhere: this._summaryOf(pair.a), bName: pair.b.name, bWhere: this._summaryOf(pair.b),
    };
  }

  _personRow(contact) {
    const open = contact.id === this._openId && this._kinds.length > 0;
    const several = contact.identities.length > 1;
    return {
      key: contact.id,
      id: contact.id,
      name: contact.name,
      tickLabel: `Tick ${contact.name} to merge`,
      ticked: false,
      countText: `${contact.count} notification${contact.count === 1 ? '' : 's'}`,
      openButton: this._kinds.length ? [{ key: contact.id, open, label: open ? 'Close' : 'About' }] : [],
      aboutText: this._aboutLine(contact),
      identities: contact.identities.map((identity) => ({
        key: identity.id, id: identity.id, handle: identity.handle, text: `${this._where(identity)}: ${identity.display || identity.handle}`,
        splits: several ? [{ key: identity.id, id: identity.id }] : [],
      })),
      about: open ? [{ key: contact.id }] : [],
    };
  }

  _aboutLine(contact) {
    const waiting = contact.profile && (contact.profile.suggested || []).length ? 'Suggestions to look at under About.' : '';
    if (!contact.about && contact.kind !== 'person' && !waiting && !contact.homeContextId) return '';
    const kind = (this._kinds.find((k) => k.kind === contact.kind) || {}).label || '';
    const home = contact.homeContextId ? this._contexts.get(contact.homeContextId) || '' : '';
    return [[[kind, home].filter(Boolean).join(', '), contact.about].filter(Boolean).join(': '), waiting].filter(Boolean).join(' ');
  }

  _toggleProfile(id) {
    this._openId = this._openId === id ? null : id;
    for (const person of this._view.state.people) {
      const open = person.id === this._openId;
      if (person.openButton[0]) Object.assign(person.openButton[0], { open, label: open ? 'Close' : 'About' });
      if (open !== (person.about.length > 0)) person.about = open ? [{ key: person.id }] : [];
    }
    this._view.flush();
    this._showAbout();
  }

  _mergeTicked() {
    const ids = this._view.state.people.filter((person) => person.ticked).map((person) => person.id);
    if (ids.length < 2) return this._tab.notify('Tick two or more people to merge.', false);
    return this.act(async () => {
      for (const fromId of ids.slice(1)) await this.call('mergeContacts', ids[0], fromId);
    }, 'Merged.');
  }
}

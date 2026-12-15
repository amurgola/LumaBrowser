import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import WidgetDom from '../widgets/WidgetDom.js';
import DetailSwitch from './DetailSwitch.js';
import HandOffMarkView from './HandOffMarkView.js';
import LocalGraph from './LocalGraph.js';
import PeopleTemplates from './PeopleTemplates.js';
import ReplyPolicyView from './ReplyPolicyView.js';

export default class PersonView {
  static ME = 'me';
  static NEW_PERSON = '__new__';
  static OTHER_LABEL = '__other__';

  static HEAD = '<div><div class="hub-pp-head">'
    + '<h2 class="hub-pp-name" title="Click to rename" tabindex="0" res="personName" res-display="!renaming" res-onclick="res.startRename"></h2>'
    + '<input class="hub-pp-input hub-pp-name-input" aria-label="Name" res="draftName" res-display="renaming" '
    + 'res-onkeydown="res.renameKey" res-onblur="res.finishRename">'
    + DetailSwitch.markup()
    + '<button class="hub-btn" title="You know who this is: take them out of To sort" res-display="!confirmed" res-onclick="res.confirm">Confirm</button>'
    + '<select class="hub-pp-select" aria-label="Merge another contact into this one" res="mergePick" res-options="mergeOptions" '
    + 'res-display="mergeOptions.length > 1" res-onchange="res.merge"></select>'
    + '</div><div class="hub-pp-sub" res="subline"></div></div>';

  static DETAILS = PeopleTemplates.section({
    title: 'Contexts',
    note: 'Where they work with you, and as what. The primary one is where their mail and direct messages go when the address does not say.',
    body: '<div res="contextLines" res-use="contextLine" res-use-by="kind" res-container></div>',
  }) + PeopleTemplates.section({
    title: 'Relations',
    body: '<div res="relationLines" res-use="relationLine" res-use-by="kind" res-container></div>',
  }) + PeopleTemplates.section({
    title: 'Reaches you through',
    note: 'Each address or workspace name. Give an address its context and mail from it is filed there, whoever else it is.',
    body: '<div res="identityLines" res-use="identityLine" res-use-by="kind" res-container></div>',
  }) + PeopleTemplates.section({
    title: 'About',
    body: '<div class="hub-pp-about" res-scope data-slot="about"></div>',
  })
    + '<div res-scope data-slot="replies"></div><div res-scope data-slot="handoffs"></div>'
    + PeopleTemplates.section({
      title: 'Merged into this person',
      attrs: 'res-display="merges.length"',
      body: '<div res="merges" res-use="merge" res-container></div>',
    });

  static MARKUP = '<div class="hub-pp-view hub-pp-split" res-attr="{ \'data-person\': contactId }"><div class="hub-pp-main">'
    + PersonView.HEAD
    + DetailSwitch.pane(DetailSwitch.ACTIVITY, '<div res-scope data-slot="timeline"></div>')
    + DetailSwitch.pane(DetailSwitch.DETAILS, PersonView.DETAILS)
    + '</div><aside class="hub-pp-aside" res-scope data-slot="graph"></aside></div>';

  static TEMPLATES = {
    contextLine: '<div class="hub-pp-line" res-attr="{ \'data-tie\': contextId }">'
      + `${PeopleTemplates.SWATCH}<button class="hub-pp-link hub-pp-grow" style="text-align:left" res-prop="contextName" res-onclick="res.openContext"></button>`
      + '<input class="hub-pp-input hub-pp-role" placeholder="Role, for example CTO" aria-label="Role" res-prop="role" res-onchange="res.saveRole">'
      + '<label class="hub-pp-check" title="Their primary context"><input type="radio" res-attr="{ name: radioName, checked: primary }" '
      + 'res-onchange="res.makePrimary">Primary</label>'
      + '<button class="hub-row-action" title="When this started or ended" res-display="!datesShown" res-onclick="res.showDates">Dates</button>'
      + '<input type="date" class="hub-pp-input hub-pp-date" title="Since" aria-label="Since" res-prop="startsOn" '
      + 'res-attr="{ hidden: !datesShown }" res-onchange="res.saveSince">'
      + '<input type="date" class="hub-pp-input hub-pp-date" title="Until (empty while it holds)" aria-label="Until (empty while it holds)" '
      + 'res-prop="endsOn" res-attr="{ hidden: !datesShown }" res-onchange="res.saveUntil">'
      + '<button class="hub-row-action" res-onclick="res.removeTie">Remove</button></div>',
    'contextLine:described': '<div class="hub-pp-line" res-attr="{ \'data-described\': contextId }">'
      + `${PeopleTemplates.SWATCH}<button class="hub-pp-link" style="text-align:left" res-prop="contextName" res-onclick="res.openContext"></button>`
      + `<span class="hub-pp-note hub-pp-grow" res-prop="text"></span>${PeopleTemplates.MAKE_TIE}</div>`,
    'contextLine:empty': '<div class="hub-pp-empty">Not tied to any context yet.</div>',
    'contextLine:adder': '<div class="hub-pp-adder"><select class="hub-pp-select" aria-label="Context" res-prop="contextId" res-options="options"></select>'
      + '<input class="hub-pp-input hub-pp-role" placeholder="Role" aria-label="Role" res-prop="role">'
      + '<button class="hub-btn" res-onclick="res.addTie">Add</button></div>',
    relationLine: '<div class="hub-pp-line" res-attr="{ \'data-relation\': id }"><span class="hub-pp-grow"><span res-prop="lead"></span>'
      + '<button class="hub-pp-link" res-prop="otherName" res-display="otherName" res-onclick="res.openOther"></button></span>'
      + '<button class="hub-row-action" res-onclick="res.removeRelation">Remove</button></div>',
    'relationLine:adder': '<div class="hub-pp-adder"><span class="hub-pp-note" res-prop="lead"></span>'
      + '<select class="hub-pp-select" aria-label="Relation" res-prop="what" res-options="whatOptions"></select>'
      + `<input class="hub-pp-input hub-pp-role" placeholder="What they are, e.g. mentor" aria-label="What they are" res-prop="label" res-attr="{ hidden: what !== '${PersonView.OTHER_LABEL}' }">`
      + `<input class="hub-pp-input hub-pp-role" placeholder="And the other way, e.g. mentee" aria-label="The other way round" res-prop="inverse" res-attr="{ hidden: what !== '${PersonView.OTHER_LABEL}' }">`
      + '<span class="hub-pp-note">of</span><select class="hub-pp-select" aria-label="Related to" res-prop="who" res-options="whoOptions"></select>'
      + '<button class="hub-btn" res-onclick="res.addRelation">Add</button></div>',
    identityLine: `<div class="hub-pp-line" res-attr="{ 'data-identity': id }">${PeopleTemplates.IDENTITY}`
      + '<select class="hub-pp-select" aria-label="Context of this address" res-prop="contextId" res-options="contextOptions" res-onchange="res.setIdentityContext"></select>'
      + '<label class="hub-pp-check" title="Several people send through it (a team mailbox): it joins nobody and its context comes from the rules">'
      + '<input type="checkbox" res-prop="shared" res-onchange="res.setShared">Shared</label>'
      + '<select class="hub-pp-select" aria-label="Belongs to another person" res-prop="moveTo" res-options="moveOptions" '
      + 'res-display="moveOptions.length > 1" res-onchange="res.moveIdentity"></select></div>',
    'identityLine:group': PeopleTemplates.GROUP,
    merge: '<div class="hub-pp-line"><span class="hub-pp-grow" res-prop="text"></span>'
      + '<button class="hub-row-action" title="Make them two contacts again, exactly as before" res-onclick="res.undoMerge">Undo</button></div>',
  };

  constructor(page) {
    this._page = page;
    this._replies = new ReplyPolicyView(page);
    this._handOffs = new HandOffMarkView(page);
    this._detail = null;
    this._onMode = () => {};
    this._datesShown = new Set();
    this._view = new ResonantView({
      markup: PersonView.MARKUP,
      templates: PersonView.TEMPLATES,
      state: {
        contactId: '', personName: '', draftName: '', renaming: false, confirmed: true, mergePick: '', mergeOptions: [], subline: '',
        mode: DetailSwitch.ACTIVITY, contextLines: [], relationLines: [], identityLines: [], merges: [],
      },
      handlers: { ...DetailSwitch.handlers((mode) => this._switch(mode)), ...this._headHandlers(), ...this._lineHandlers() },
    });
  }

  mount(host) {
    this._host = host;
    this._view.mount(host);
    this._slot('timeline').appendChild(this._page.timeline.element());
    this._replies.mount(this._slot('replies'));
    this._handOffs.mount(this._slot('handoffs'));
    return this;
  }

  show(detail, mode, onMode) {
    const { contact } = detail;
    this._detail = detail;
    this._onMode = onMode;
    this._view.set({
      contactId: contact.id,
      personName: contact.name,
      confirmed: !!contact.confirmed,
      mergePick: '',
      mergeOptions: this._mergeOptions(contact),
      subline: PersonView._subline(contact, detail),
      mode,
      contextLines: this._contextLines(detail),
      relationLines: this._relationLines(detail),
      identityLines: this._identityLines(detail),
      merges: detail.merges.map((merge) => ({ key: merge.id, id: merge.id, text: `${merge.fromName}, ${WidgetDom.relativeTime(merge.mergedAt)}` })),
    });
    this._drawAbout(contact);
    this._slot('graph').replaceChildren(LocalGraph.element(document, detail.graph, (node) => this._openNode(node)));
    this._replies.show(contact.id);
    this._handOffs.show(contact);
  }


  get _contactId() {
    return this._detail.contact.id;
  }

  _act(fn, message) {
    return this._page.act(fn, message);
  }

  _switch(mode) {
    this._view.state.mode = mode;
    this._onMode(mode);
  }

  _openNode(node) {
    const target = node.type === 'context' ? { type: 'context', id: node.id } : node.type === 'person' ? { type: 'person', id: node.id } : null;
    return this._page.open(target);
  }

  _slot(name) {
    return this._host.querySelector(`[data-slot="${name}"]`);
  }


  _headHandlers() {
    return {
      startRename: () => this._startRename(),
      renameKey: (item, event) => this._renameKey(event),
      finishRename: () => this._finishRename(),
      confirm: () => this._act(() => this._page.call('confirmContact', this._contactId), 'Confirmed.'),
      merge: () => this._merge(this._view.state.mergePick),
    };
  }

  static _subline(contact, detail) {
    const toYou = detail.relations.filter((r) => r.otherId === PersonView.ME).map((r) => r.is);
    const primary = detail.affiliations.find((a) => a.primary);
    const work = primary ? [primary.role, primary.contextName].filter(Boolean).join(' at ') : '';
    return [toYou.length ? `Your ${toYou.join(', ')}` : '', work, contact.role && !toYou.length ? contact.role : ''].filter(Boolean).join('. ');
  }

  async _startRename() {
    this._view.set({ renaming: true, draftName: this._detail.contact.name });
    await this._view.settled();
    const input = this._host.querySelector('.hub-pp-name-input');
    if (input) input.focus();
  }

  _renameKey(event) {
    if (event.key === 'Escape') this._view.state.draftName = this._detail.contact.name;
    if (event.key === 'Enter' || event.key === 'Escape') event.target.blur();
  }

  _finishRename() {
    if (!this._view.state.renaming) return undefined;
    const name = this._detail.contact.name;
    const next = String(this._view.state.draftName || '').trim();
    this._view.state.renaming = false;
    if (!next || next === name) return this._page.refresh();
    return this._act(() => this._page.call('renameContact', this._contactId, next), 'Name saved.');
  }

  _mergeOptions(contact) {
    const index = this._page.index();
    const others = [...index.people, ...index.toSort.unseen].filter((p) => p.id !== contact.id);
    if (!others.length) return [];
    return [{ value: '', label: 'Same person as...' }, ...others.map((p) => ({ value: p.id, label: `${p.name}${p.where ? ` (${p.where})` : ''}` }))];
  }

  _merge(otherId) {
    if (!otherId) return undefined;
    return this._act(() => this._page.call('mergeContacts', this._contactId, otherId), 'Merged. You can undo it below.');
  }


  _lineHandlers() {
    const tie = (line, patch, message) => this._act(() => this._page.call('setAffiliation', { contactId: this._contactId, contextId: line.contextId, ...patch }), message);
    const identity = (line, patch, message) => this._act(() => this._page.call('setContactIdentity', line.id, patch), message);
    return {
      openContext: (line) => this._page.open({ type: 'context', id: line.contextId }),
      saveRole: (line) => tie(line, { role: line.role }, 'Role saved.'),
      makePrimary: (line) => tie(line, { primary: true }, 'Primary context saved.'),
      showDates: (line) => this._showDates(line),
      saveSince: (line) => tie(line, { startsOn: line.startsOn }, 'Saved.'),
      saveUntil: (line) => tie(line, { endsOn: line.endsOn }, 'Saved.'),
      removeTie: (line) => this._act(() => this._page.call('removeAffiliation', this._contactId, line.contextId), 'Removed.'),
      makeTie: (line) => tie(line, {}, 'Tied.'),
      addTie: (line) => (line.contextId ? tie(line, { role: line.role }, 'Added.') : undefined),
      openOther: (line) => this._page.open({ type: 'person', id: line.otherId }),
      removeRelation: (line) => this._act(() => this._page.call('removeRelation', line.id), 'Removed.'),
      addRelation: (line) => this._addRelation(line),
      setIdentityContext: (line) => identity(line, { contextId: line.contextId }, 'Saved.'),
      setShared: (line) => identity(line, { shared: line.shared }, 'Saved.'),
      moveIdentity: (line) => this._moveIdentity(line),
      undoMerge: (line) => this._undoMerge(line),
    };
  }

  _contextLines(detail) {
    const { contact } = detail;
    const lines = detail.affiliations.map((tie) => ({
      key: `tie:${tie.contextId}`, kind: 'tie', contextId: tie.contextId, contextName: tie.contextName || 'A removed context',
      color: tie.color || 'var(--hub-muted)', role: tie.role || '', primary: !!tie.primary, radioName: `primary-${contact.id}`,
      startsOn: tie.startsOn || '', endsOn: tie.endsOn || '', datesShown: !!(tie.startsOn || tie.endsOn) || this._datesShown.has(tie.contextId),
    }));
    const { described } = detail;
    if (described) {
      lines.push({
        key: 'described', kind: 'described', contextId: described.contextId, contextName: described.contextName,
        color: described.color || 'var(--hub-muted)', text: described.text ? `From their description: "${described.text}"` : 'From Belongs to',
      });
    }
    if (!lines.length) lines.push({ key: 'empty', kind: 'empty' });
    const held = new Set(detail.affiliations.map((a) => a.contextId));
    const free = [...this._page.contexts().values()].filter((c) => !held.has(c.id));
    if (free.length) {
      lines.push({ key: 'adder', kind: 'adder', contextId: '', role: '', options: [{ value: '', label: 'Add a context...' }, ...free.map((c) => ({ value: c.id, label: c.name }))] });
    }
    return lines;
  }

  async _showDates(line) {
    this._datesShown.add(line.contextId);
    line.datesShown = true;
    await this._view.settled();
    const since = this._host.querySelector(`[data-tie="${line.contextId}"] .hub-pp-date`);
    if (since) since.focus();
  }

  _relationLines(detail) {
    const { contact } = detail;
    const { people, pairs } = this._page.index();
    const lines = detail.relations.map((tie) => ({
      key: `relation:${tie.id}`, kind: 'relation', id: tie.id, otherId: tie.otherId,
      lead: tie.otherId === PersonView.ME ? `Your ${tie.is}` : `${tie.is.charAt(0).toUpperCase()}${tie.is.slice(1)} of `,
      otherName: tie.otherId === PersonView.ME ? '' : tie.otherName,
    }));
    lines.push({
      key: 'adder', kind: 'adder', lead: `${contact.name} is`, what: '', label: '', inverse: '', who: PersonView.ME,
      whatOptions: [{ value: '', label: 'what...' }, ...pairs.map((p) => ({ value: p.label, label: p.label })), { value: PersonView.OTHER_LABEL, label: 'something else' }],
      whoOptions: [{ value: PersonView.ME, label: 'You' }, ...people.filter((p) => p.id !== contact.id).map((p) => ({ value: p.id, label: p.name }))],
    });
    return lines;
  }

  _addRelation(line) {
    const custom = line.what === PersonView.OTHER_LABEL;
    const chosen = custom ? String(line.label || '').trim() : line.what;
    if (!chosen) return undefined;
    const relation = { fromId: line.who, toId: this._contactId, label: chosen, inverse: custom ? String(line.inverse || '').trim() : undefined };
    return this._act(() => this._page.call('addRelation', relation), 'Relation added.');
  }

  _identityLines(detail) {
    const groups = new Map();
    for (const identity of detail.identities) {
      const heading = identity.contextName || (identity.seenInNames[0] ? `Seen in ${identity.seenInNames.join(', ')}` : 'No context');
      if (!groups.has(heading)) groups.set(heading, []);
      groups.get(heading).push(identity);
    }
    const contextOptions = [{ value: '', label: 'No context of its own' }, ...[...this._page.contexts().values()].map((c) => ({ value: c.id, label: c.name }))];
    const moveOptions = this._moveOptions(detail);
    return [...groups].flatMap(([heading, identities]) => [
      { key: `group:${heading}`, kind: 'group', text: heading },
      ...identities.map((identity) => ({
        key: `identity:${identity.id}`, kind: 'identity', id: identity.id,
        handle: identity.handle.includes('@') ? identity.handle : identity.display, handleTitle: identity.handle,
        meta: [identity.apps.join(', '), `${identity.count} message${identity.count === 1 ? '' : 's'}`, identity.lastAt ? `last ${WidgetDom.relativeTime(identity.lastAt)}` : ''].filter(Boolean).join(', '),
        contextId: identity.contextId || '', contextOptions, shared: !!identity.shared, moveTo: '', moveOptions,
      })),
    ]);
  }

  _moveOptions(detail) {
    const people = this._page.index().people.filter((p) => p.id !== detail.contact.id);
    const options = [...(detail.identities.length > 1 ? [{ value: PersonView.NEW_PERSON, label: 'A new person (split off)' }] : []), ...people.map((p) => ({ value: p.id, label: p.name }))];
    return options.length ? [{ value: '', label: 'Move to...' }, ...options] : [];
  }

  _moveIdentity(line) {
    if (!line.moveTo) return undefined;
    if (line.moveTo === PersonView.NEW_PERSON) return this._act(() => this._page.call('splitContactIdentity', line.id), 'Split into a person of its own.');
    return this._act(() => this._page.call('moveContactIdentity', line.id, line.moveTo), 'Moved.');
  }

  _undoMerge(line) {
    return this._act(async () => {
      const undone = await this._page.call('undoContactMerge', line.id);
      if (undone && undone.profileKept) this._page.notify('Undone. What you changed here since the merge was kept.', true);
    }, 'Undone.');
  }


  _drawAbout(contact) {
    this._page.about.mount(this._slot('about'), contact, this._page.index().kinds, []);
  }
}

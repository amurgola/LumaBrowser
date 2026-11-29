import WidgetDom from '../widgets/WidgetDom.js';
import DetailSwitch from './DetailSwitch.js';
import LocalGraph from './LocalGraph.js';

export default class PersonView {
  static ME = 'me';
  static NEW_PERSON = '__new__';
  static OTHER_LABEL = '__other__';

  constructor(page) {
    this._page = page;
  }

  element(detail, mode, onMode) {
    const { contact } = detail;
    this._detail = detail;
    return WidgetDom.el('div', { class: 'hub-pp-view hub-pp-split', data: { person: contact.id } }, [
      WidgetDom.el('div', { class: 'hub-pp-main' }, [
        this._head(contact, detail, mode, onMode),
        DetailSwitch.pane(DetailSwitch.ACTIVITY, mode, [this._page.timeline.element()]),
        DetailSwitch.pane(DetailSwitch.DETAILS, mode, [
          this._section('Contexts', this._affiliations(detail), 'Where they work with you, and as what. The primary one is where their mail and direct messages go when the address does not say.'),
          this._section('Relations', this._relations(detail)),
          this._section('Reaches you through', this._identities(detail), 'Each address or workspace name. Give an address its context and mail from it is filed there, whoever else it is.'),
          this._section('About', this._about(contact)),
          detail.merges.length ? this._section('Merged into this person', this._merges(detail)) : null,
        ]),
      ]),
      WidgetDom.el('aside', { class: 'hub-pp-aside' }, [LocalGraph.element(document, detail.graph, (node) => this._page.open(PersonView._target(node)))]),
    ]);
  }

  static _target(node) {
    return node.type === 'context' ? { type: 'context', id: node.id } : node.type === 'person' ? { type: 'person', id: node.id } : null;
  }

  _section(title, body, note = '') {
    return WidgetDom.el('section', { class: 'hub-pp-section' }, [
      WidgetDom.el('div', { class: 'hub-pp-section-head' }, [WidgetDom.el('h3', { class: 'hub-pp-section-title', text: title }), note ? WidgetDom.el('span', { class: 'hub-pp-note', text: note }) : null]),
      body,
    ]);
  }


  _head(contact, detail, mode, onMode) {
    const name = WidgetDom.el('h2', { class: 'hub-pp-name', text: contact.name, title: 'Click to rename', tabindex: '0', on: { click: () => this._rename(name, contact) } });
    return WidgetDom.el('div', {}, [
      WidgetDom.el('div', { class: 'hub-pp-head' }, [
        name,
        DetailSwitch.element(mode, onMode),
        contact.confirmed ? null : WidgetDom.el('button', { class: 'hub-btn', text: 'Confirm', title: 'You know who this is: take them out of To sort', on: { click: () => this._page.act(() => this._page.call('confirmContact', contact.id), 'Confirmed.') } }),
        this._mergePicker(contact),
      ]),
      WidgetDom.el('div', { class: 'hub-pp-sub', text: PersonView._subline(contact, detail) }),
    ]);
  }

  static _subline(contact, detail) {
    const toYou = detail.relations.filter((r) => r.otherId === PersonView.ME).map((r) => r.is);
    const primary = detail.affiliations.find((a) => a.primary);
    const work = primary ? [primary.role, primary.contextName].filter(Boolean).join(' at ') : '';
    return [toYou.length ? `Your ${toYou.join(', ')}` : '', work, contact.role && !toYou.length ? contact.role : ''].filter(Boolean).join('. ');
  }

  _rename(heading, contact) {
    const input = WidgetDom.el('input', { class: 'hub-pp-input hub-pp-name-input', value: contact.name, 'aria-label': 'Name' });
    const save = () => {
      const next = input.value.trim();
      if (!next || next === contact.name) return this._page.refresh();
      return this._page.act(() => this._page.call('renameContact', contact.id, next), 'Name saved.');
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); if (e.key === 'Escape') { input.value = contact.name; input.blur(); } });
    input.addEventListener('blur', save, { once: true });
    heading.replaceWith(input);
    input.focus();
  }

  _mergePicker(contact) {
    const index = this._page.index();
    const others = [...index.people, ...index.toSort.unseen].filter((p) => p.id !== contact.id);
    if (!others.length) return null;
    return PersonView._select('Same person as...', others.map((p) => ({ value: p.id, label: `${p.name}${p.where ? ` (${p.where})` : ''}` })), (id) => (
      this._page.act(() => this._page.call('mergeContacts', contact.id, id), 'Merged. You can undo it below.')
    ), 'Merge another contact into this one');
  }


  _affiliations(detail) {
    const { contact } = detail;
    const rows = detail.affiliations.map((tie) => this._tie(contact, tie));
    const held = new Set(detail.affiliations.map((a) => a.contextId));
    const free = [...this._page.contexts().values()].filter((c) => !held.has(c.id));
    return WidgetDom.el('div', {}, [
      ...rows,
      detail.described ? this._describedTie(contact, detail.described) : null,
      rows.length || detail.described ? null : WidgetDom.el('div', { class: 'hub-pp-empty', text: 'Not tied to any context yet.' }),
      free.length ? this._tieAdder(contact, free) : null,
    ]);
  }

  _describedTie(contact, described) {
    return WidgetDom.el('div', { class: 'hub-pp-line', data: { described: described.contextId } }, [
      WidgetDom.el('span', { class: 'hub-pp-swatch', style: `background:${described.color || 'var(--hub-muted)'}` }),
      WidgetDom.el('button', { class: 'hub-pp-link', text: described.contextName, style: 'text-align:left', on: { click: () => this._page.open({ type: 'context', id: described.contextId }) } }),
      WidgetDom.el('span', { class: 'hub-pp-note hub-pp-grow', text: described.text ? `From their description: "${described.text}"` : 'From Belongs to' }),
      WidgetDom.el('button', {
        class: 'hub-row-action', text: 'Make it a tie', title: 'Tie them to this context, so a role and dates can be added',
        on: { click: () => this._page.act(() => this._page.call('setAffiliation', { contactId: contact.id, contextId: described.contextId }), 'Tied.') },
      }),
    ]);
  }

  _tie(contact, tie) {
    const set = (patch, message) => this._page.act(() => this._page.call('setAffiliation', { contactId: contact.id, contextId: tie.contextId, ...patch }), message);
    return WidgetDom.el('div', { class: 'hub-pp-line', data: { tie: tie.contextId } }, [
      WidgetDom.el('span', { class: 'hub-pp-swatch', style: `background:${tie.color || 'var(--hub-muted)'}` }),
      WidgetDom.el('button', { class: 'hub-pp-link hub-pp-grow', text: tie.contextName || 'A removed context', style: 'text-align:left', on: { click: () => this._page.open({ type: 'context', id: tie.contextId }) } }),
      WidgetDom.el('input', { class: 'hub-pp-input hub-pp-role', value: tie.role, placeholder: 'Role, for example CTO', 'aria-label': 'Role', on: { change: (e) => set({ role: e.target.value }, 'Role saved.') } }),
      WidgetDom.el('label', { class: 'hub-pp-check', title: 'Their primary context' }, [
        WidgetDom.el('input', { type: 'radio', name: `primary-${contact.id}`, checked: tie.primary, on: { change: () => set({ primary: true }, 'Primary context saved.') } }), 'Primary',
      ]),
      ...this._dates(tie, set),
      WidgetDom.el('button', { class: 'hub-row-action', text: 'Remove', on: { click: () => this._page.act(() => this._page.call('removeAffiliation', contact.id, tie.contextId), 'Removed.') } }),
    ]);
  }

  _dates(tie, set) {
    const field = (key, value, label) => WidgetDom.el('input', {
      type: 'date', class: 'hub-pp-input hub-pp-date', value: value || '', title: label, 'aria-label': label, hidden: !tie.startsOn && !tie.endsOn,
      on: { change: (e) => set({ [key]: e.target.value }, 'Saved.') },
    });
    const since = field('startsOn', tie.startsOn, 'Since');
    const until = field('endsOn', tie.endsOn, 'Until (empty while it holds)');
    if (!since.hidden) return [since, until];
    const reveal = WidgetDom.el('button', { class: 'hub-row-action', text: 'Dates', title: 'When this started or ended', on: { click: () => { since.hidden = false; until.hidden = false; reveal.remove(); since.focus(); } } });
    return [reveal, since, until];
  }

  _tieAdder(contact, free) {
    const context = PersonView._select('Add a context...', free.map((c) => ({ value: c.id, label: c.name })), null, 'Context');
    const role = WidgetDom.el('input', { class: 'hub-pp-input hub-pp-role', placeholder: 'Role', 'aria-label': 'Role' });
    const add = WidgetDom.el('button', {
      class: 'hub-btn', text: 'Add',
      on: { click: () => context.value && this._page.act(() => this._page.call('setAffiliation', { contactId: contact.id, contextId: context.value, role: role.value }), 'Added.') },
    });
    return WidgetDom.el('div', { class: 'hub-pp-adder' }, [context, role, add]);
  }


  _relations(detail) {
    const { contact } = detail;
    return WidgetDom.el('div', {}, [
      ...detail.relations.map((tie) => WidgetDom.el('div', { class: 'hub-pp-line', data: { relation: tie.id } }, [
        WidgetDom.el('span', { class: 'hub-pp-grow' }, PersonView._relationWords(tie, (id) => this._page.open({ type: 'person', id }))),
        WidgetDom.el('button', { class: 'hub-row-action', text: 'Remove', on: { click: () => this._page.act(() => this._page.call('removeRelation', tie.id), 'Removed.') } }),
      ])),
      this._relationAdder(contact),
    ]);
  }

  static _relationWords(tie, openPerson) {
    if (tie.otherId === PersonView.ME) return [`Your ${tie.is}`];
    const word = tie.is.charAt(0).toUpperCase() + tie.is.slice(1);
    return [`${word} of `, WidgetDom.el('button', { class: 'hub-pp-link', text: tie.otherName, on: { click: () => openPerson(tie.otherId) } })];
  }

  _relationAdder(contact) {
    const { people, pairs } = this._page.index();
    const who = PersonView._select(null, [{ value: PersonView.ME, label: 'You' }, ...people.filter((p) => p.id !== contact.id).map((p) => ({ value: p.id, label: p.name }))], null, 'Related to');
    const what = PersonView._select('what...', [...pairs.map((p) => ({ value: p.label, label: p.label })), { value: PersonView.OTHER_LABEL, label: 'something else' }], null, 'Relation');
    const label = WidgetDom.el('input', { class: 'hub-pp-input hub-pp-role', placeholder: 'What they are, e.g. mentor', 'aria-label': 'What they are', hidden: true });
    const inverse = WidgetDom.el('input', { class: 'hub-pp-input hub-pp-role', placeholder: 'And the other way, e.g. mentee', 'aria-label': 'The other way round', hidden: true });
    what.addEventListener('change', () => { label.hidden = inverse.hidden = what.value !== PersonView.OTHER_LABEL; });
    const add = WidgetDom.el('button', {
      class: 'hub-btn', text: 'Add',
      on: {
        click: () => {
          const custom = what.value === PersonView.OTHER_LABEL;
          const chosen = custom ? label.value.trim() : what.value;
          if (!chosen) return undefined;
          return this._page.act(() => this._page.call('addRelation', { fromId: who.value, toId: contact.id, label: chosen, inverse: custom ? inverse.value.trim() : undefined }), 'Relation added.');
        },
      },
    });
    return WidgetDom.el('div', { class: 'hub-pp-adder' }, [WidgetDom.el('span', { class: 'hub-pp-note', text: `${contact.name} is` }), what, label, inverse, WidgetDom.el('span', { class: 'hub-pp-note', text: 'of' }), who, add]);
  }


  _identities(detail) {
    const groups = new Map();
    for (const identity of detail.identities) {
      const heading = identity.contextName || (identity.seenInNames[0] ? `Seen in ${identity.seenInNames.join(', ')}` : 'No context');
      if (!groups.has(heading)) groups.set(heading, []);
      groups.get(heading).push(identity);
    }
    const box = WidgetDom.el('div', {});
    for (const [heading, identities] of groups) {
      box.appendChild(WidgetDom.el('div', { class: 'hub-pp-group', text: heading, style: 'padding-left:0' }));
      for (const identity of identities) box.appendChild(this._identity(detail.contact, identity, detail.identities.length));
    }
    return box;
  }

  _identity(contact, identity, total) {
    const set = (patch, message) => this._page.act(() => this._page.call('setContactIdentity', identity.id, patch), message);
    const contexts = [...this._page.contexts().values()];
    const belongs = PersonView._select(null, [{ value: '', label: 'No context of its own' }, ...contexts.map((c) => ({ value: c.id, label: c.name }))], (value) => set({ contextId: value }, 'Saved.'), 'Context of this address', identity.contextId || '');
    const shared = WidgetDom.el('label', { class: 'hub-pp-check', title: 'Several people send through it (a team mailbox): it joins nobody and its context comes from the rules' }, [
      WidgetDom.el('input', { type: 'checkbox', checked: identity.shared, on: { change: (e) => set({ shared: e.target.checked }, 'Saved.') } }), 'Shared',
    ]);
    const meta = [identity.apps.join(', '), `${identity.count} message${identity.count === 1 ? '' : 's'}`, identity.lastAt ? `last ${WidgetDom.relativeTime(identity.lastAt)}` : ''].filter(Boolean).join(', ');
    return WidgetDom.el('div', { class: 'hub-pp-line', data: { identity: identity.id } }, [
      WidgetDom.el('div', { class: 'hub-pp-identity hub-pp-grow' }, [
        WidgetDom.el('span', { class: 'hub-pp-identity-handle', text: identity.handle.includes('@') ? identity.handle : identity.display, title: identity.handle }),
        WidgetDom.el('span', { class: 'hub-pp-identity-meta', text: meta }),
      ]),
      belongs,
      shared,
      this._mover(contact, identity, total),
    ]);
  }

  _mover(contact, identity, total) {
    const people = this._page.index().people.filter((p) => p.id !== contact.id);
    const options = [...(total > 1 ? [{ value: PersonView.NEW_PERSON, label: 'A new person (split off)' }] : []), ...people.map((p) => ({ value: p.id, label: p.name }))];
    if (!options.length) return null;
    return PersonView._select('Move to...', options, (value) => (value === PersonView.NEW_PERSON
      ? this._page.act(() => this._page.call('splitContactIdentity', identity.id), 'Split into a person of its own.')
      : this._page.act(() => this._page.call('moveContactIdentity', identity.id, value), 'Moved.')), 'Belongs to another person');
  }


  _about(contact) {
    const box = WidgetDom.el('div', { class: 'hub-pp-about', html: this._page.about.html(contact, this._page.index().kinds, []) });
    box.addEventListener('click', (e) => {
      const button = e.target.closest('button[data-action]');
      if (button && this._page.about.handles(button.dataset.action)) this._page.about.press(button, contact.id, button.closest('[data-profile]'), this._page.index().kinds);
    });
    return box;
  }

  _merges(detail) {
    return WidgetDom.el('div', {}, detail.merges.map((merge) => WidgetDom.el('div', { class: 'hub-pp-line' }, [
      WidgetDom.el('span', { class: 'hub-pp-grow', text: `${merge.fromName}, ${WidgetDom.relativeTime(merge.mergedAt)}` }),
      WidgetDom.el('button', { class: 'hub-row-action', text: 'Undo', title: 'Make them two contacts again, exactly as before', on: { click: () => this._page.act(async () => {
        const undone = await this._page.call('undoContactMerge', merge.id);
        if (undone && undone.profileKept) this._page.notify('Undone. What you changed here since the merge was kept.', true);
      }, 'Undone.') } }),
    ])));
  }

  static _select(prompt, options, onPick, label, value = null) {
    const select = WidgetDom.el('select', { class: 'hub-pp-select', 'aria-label': label || prompt || '' });
    if (prompt) select.appendChild(WidgetDom.el('option', { value: '', text: prompt }));
    for (const o of options) select.appendChild(WidgetDom.el('option', { value: o.value, text: o.label, selected: value != null && o.value === value }));
    if (onPick) select.addEventListener('change', () => { if (select.value || !prompt) onPick(select.value); });
    return select;
  }
}

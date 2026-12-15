import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import ContextsSection from '../settings/ContextsSection.js';
import DetailSwitch from './DetailSwitch.js';
import LocalGraph from './LocalGraph.js';
import PeopleTemplates from './PeopleTemplates.js';

export default class ContextView {
  static MARKUP = '<div class="hub-pp-view hub-pp-split" res-attr="{ \'data-context\': contextId }"><div class="hub-pp-main">'
    + '<div class="hub-pp-head"><span class="hub-pp-swatch" res-attr="{ style: \'width:12px;height:12px;background:\' + color }"></span>'
    + `<h2 class="hub-pp-name" res="contextName"></h2>${DetailSwitch.markup()}</div>`
    + DetailSwitch.pane(DetailSwitch.ACTIVITY, '<div class="hub-pp-card" style="margin-top:var(--space-3)" res-display="hasSummary">'
      + '<div class="hub-pp-card-head" res="headline" res-display="headline"></div><div res="summaryText" res-display="summaryText"></div>'
      + '<div class="hub-pp-note" style="margin-top:4px" res="reason" res-display="reason"></div></div>'
      + '<div res-scope data-slot="timeline"></div>')
    + DetailSwitch.pane(DetailSwitch.DETAILS, PeopleTemplates.section({
      title: 'People',
      note: 'Everyone whose mail and direct messages are filed here.',
      body: '<div res="people" res-use="member" res-empty="noMembers" res-container></div>',
    }) + PeopleTemplates.section({
      title: 'Rules and sources',
      note: 'What files activity under this context.',
      body: '<div class="hub-pp-rules" res-scope data-slot="rules"></div>',
    }))
    + '</div><aside class="hub-pp-aside" res-scope data-slot="graph"></aside></div>';

  static TEMPLATES = {
    member: '<div class="hub-pp-line" res-attr="{ \'data-person\': contactId }">'
      + '<button class="hub-pp-link hub-pp-grow" style="text-align:left" res-prop="name" res-onclick="res.openPerson"></button>'
      + '<span class="hub-pp-note" res-prop="role" res-display="role"></span>'
      + `<span class="${PeopleTemplates.CONTENTS}" res-prop="marks" res-use="mark" res-use-by="kind"></span></div>`,
    noMembers: '<div class="hub-pp-empty" style="padding-left:0">Nobody is tied to this context yet. Add it to a person under Contexts on their page.</div>',
    mark: '<span class="hub-pp-tag" res-prop="text" res-attr="{ title: item.title || null }"></span>',
    'mark:tie': PeopleTemplates.MAKE_TIE,
  };

  constructor(page) {
    this._page = page;
    this._section = new ContextsSection(this);
    this._contextId = null;
    this._rulesShown = false;
    this._onMode = () => {};
    this._view = new ResonantView({
      markup: ContextView.MARKUP,
      templates: ContextView.TEMPLATES,
      state: { contextId: '', contextName: '', color: '', mode: DetailSwitch.ACTIVITY, hasSummary: false, headline: '', summaryText: '', reason: '', people: [] },
      handlers: {
        ...DetailSwitch.handlers((mode) => this._switch(mode)),
        openPerson: (member) => this._page.open({ type: 'person', id: member.contactId }),
        makeTie: (mark) => this._page.act(() => this._page.call('setAffiliation', { contactId: mark.contactId, contextId: this._contextId }), 'Tied.'),
      },
    });
  }

  mount(host) {
    this._host = host;
    this._view.mount(host);
    this._slot('timeline').appendChild(this._page.timeline.element());
    return this;
  }

  async show(detail, mode, onMode) {
    const { context } = detail;
    this._contextId = context.id;
    this._onMode = onMode;
    this._view.set({
      contextId: context.id,
      contextName: context.name,
      color: context.color || 'var(--hub-muted)',
      mode,
      ...ContextView._summary(detail.summary),
      people: detail.people.map((person) => ContextView._member(person)),
    });
    this._slot('graph').replaceChildren(LocalGraph.element(document, detail.graph, (node) => this._page.open(node.type === 'context' ? { type: 'context', id: node.id } : { type: 'person', id: node.id })));
    await this._showRules(context.id);
  }


  invoke(channel, ...args) {
    return this._page.call('settingsInvoke', channel, args);
  }

  notify(message, ok) {
    this._page.notify(message, ok);
  }

  reloadAll() {
    return this._section.load();
  }


  _switch(mode) {
    this._view.state.mode = mode;
    this._onMode(mode);
  }

  async _showRules(contextId) {
    if (!this._rulesShown) {
      const rules = this._slot('rules');
      rules.innerHTML = this._section.html();
      this._section.bind(rules);
      this._section.focus({ contextId });
      this._rulesShown = true;
    }
    await this._section.load();
  }

  _slot(name) {
    return this._host.querySelector(`[data-slot="${name}"]`);
  }

  static _summary(summary) {
    const card = summary || {};
    return {
      hasSummary: !!summary,
      headline: card.headline || '',
      summaryText: card.summary || '',
      reason: card.needsYou && card.reason ? card.reason : '',
    };
  }

  static _member(person) {
    const marks = [];
    if (person.primary) marks.push({ key: 'primary', kind: 'tag', text: 'Primary', title: 'This is their primary context' });
    if (!person.current) marks.push({ key: 'until', kind: 'tag', text: `Until ${person.endsOn}`, title: '' });
    if (person.inferred) {
      marks.push({ key: 'described', kind: 'tag', text: 'From their description', title: person.described ? `"${person.described}"` : 'Belongs to, with no tie' });
      marks.push({ key: 'tie', kind: 'tie', contactId: person.contactId });
    }
    return { key: person.contactId, contactId: person.contactId, name: person.name, role: person.role || '', marks };
  }
}

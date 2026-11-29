import ContextsSection from '../settings/ContextsSection.js';
import WidgetDom from '../widgets/WidgetDom.js';
import DetailSwitch from './DetailSwitch.js';
import LocalGraph from './LocalGraph.js';

export default class ContextView {
  constructor(page) {
    this._page = page;
    this._section = new ContextsSection(this);
  }

  element(detail, mode, onMode) {
    const { context } = detail;
    this._rules = WidgetDom.el('div', { class: 'hub-pp-rules', html: this._section.html() });
    return WidgetDom.el('div', { class: 'hub-pp-view hub-pp-split', data: { context: context.id } }, [
      WidgetDom.el('div', { class: 'hub-pp-main' }, [
        WidgetDom.el('div', { class: 'hub-pp-head' }, [
          WidgetDom.el('span', { class: 'hub-pp-swatch', style: `width:12px;height:12px;background:${context.color || 'var(--hub-muted)'}` }),
          WidgetDom.el('h2', { class: 'hub-pp-name', text: context.name }),
          DetailSwitch.element(mode, onMode),
        ]),
        DetailSwitch.pane(DetailSwitch.ACTIVITY, mode, [detail.summary ? ContextView._summary(detail.summary) : null, this._page.timeline.element()]),
        DetailSwitch.pane(DetailSwitch.DETAILS, mode, [
          ContextView._titled('People', this._people(detail), 'Everyone whose mail and direct messages are filed here.'),
          ContextView._titled('Rules and sources', this._rules, 'What files activity under this context.'),
        ]),
      ]),
      WidgetDom.el('aside', { class: 'hub-pp-aside' }, [
        LocalGraph.element(document, detail.graph, (node) => this._page.open(node.type === 'context' ? { type: 'context', id: node.id } : { type: 'person', id: node.id })),
      ]),
    ]);
  }

  async loadRules(contextId) {
    this._section.unbind();
    this._section.bind(this._rules);
    this._section.focus({ contextId });
    await this._section.load();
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


  _people(detail) {
    if (!detail.people.length) return WidgetDom.el('div', { class: 'hub-pp-empty', style: 'padding-left:0', text: 'Nobody is tied to this context yet. Add it to a person under Contexts on their page.' });
    return WidgetDom.el('div', {}, detail.people.map((p) => WidgetDom.el('div', { class: 'hub-pp-line', data: { person: p.contactId } }, [
      WidgetDom.el('button', { class: 'hub-pp-link hub-pp-grow', text: p.name, style: 'text-align:left', on: { click: () => this._page.open({ type: 'person', id: p.contactId }) } }),
      p.role ? WidgetDom.el('span', { class: 'hub-pp-note', text: p.role }) : null,
      p.primary ? WidgetDom.el('span', { class: 'hub-pp-tag', text: 'Primary', title: 'This is their primary context' }) : null,
      p.current ? null : WidgetDom.el('span', { class: 'hub-pp-tag', text: `Until ${p.endsOn}` }),
      ...(p.inferred ? this._inferred(detail.context, p) : []),
    ])));
  }

  _inferred(context, person) {
    return [
      WidgetDom.el('span', { class: 'hub-pp-tag', text: 'From their description', title: person.described ? `"${person.described}"` : 'Belongs to, with no tie' }),
      WidgetDom.el('button', {
        class: 'hub-row-action', text: 'Make it a tie', title: 'Tie them to this context, so a role and dates can be added',
        on: { click: () => this._page.act(() => this._page.call('setAffiliation', { contactId: person.contactId, contextId: context.id }), 'Tied.') },
      }),
    ];
  }

  static _summary(summary) {
    return WidgetDom.el('div', { class: 'hub-pp-card', style: 'margin-top:var(--space-3)' }, [
      summary.headline ? WidgetDom.el('div', { class: 'hub-pp-card-head', text: summary.headline }) : null,
      summary.summary ? WidgetDom.el('div', { text: summary.summary }) : null,
      summary.needsYou && summary.reason ? WidgetDom.el('div', { class: 'hub-pp-note', style: 'margin-top:4px', text: summary.reason }) : null,
    ]);
  }

  static _titled(title, body, note = '') {
    return WidgetDom.el('section', { class: 'hub-pp-section' }, [
      WidgetDom.el('div', { class: 'hub-pp-section-head' }, [WidgetDom.el('h3', { class: 'hub-pp-section-title', text: title }), note ? WidgetDom.el('span', { class: 'hub-pp-note', text: note }) : null]),
      body,
    ]);
  }
}

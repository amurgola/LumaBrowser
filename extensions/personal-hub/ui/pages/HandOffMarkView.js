import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import AssistantTier from '../AssistantTier.js';
import PeopleTemplates from './PeopleTemplates.js';

export default class HandOffMarkView {
  static TITLE = 'Hand-offs';
  static LABEL = 'Can take hand-offs';
  static HINT = 'Shown when you hand a task to someone.';

  static MARKUP = PeopleTemplates.section({
    title: HandOffMarkView.TITLE,
    attrs: 'res-attr="{ hidden: !shown }"',
    body: '<div class="hub-pp-handoffs" res-attr="{ \'data-handoffs\': contactId }">'
      + '<div class="hub-pp-line" data-line="handoffs" res="mark"><div class="hub-pp-identity hub-pp-grow">'
      + `<span class="hub-pp-identity-handle">${HandOffMarkView.LABEL}</span><span class="hub-pp-identity-meta">${HandOffMarkView.HINT}</span></div>`
      + UiParts.switch('takes', { name: HandOffMarkView.LABEL, title: HandOffMarkView.HINT, on: 'save', attrs: "role: 'switch', 'data-takes-handoffs': true" })
      + `${PeopleTemplates.ERRORS}</div></div>`,
  });

  constructor(page) {
    this._page = page;
    this._contactId = null;
    this._view = new ResonantView({
      markup: HandOffMarkView.MARKUP,
      templates: PeopleTemplates.ERROR_TEMPLATES,
      state: { shown: false, contactId: '', mark: { takes: false, errors: [] } },
      handlers: { save: () => this._save() },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  async show(contact) {
    this._contactId = contact ? contact.id : null;
    if (!contact) {
      this._view.set({ shown: false });
      return;
    }
    let marked = null;
    try { marked = await this._call('handOffPeople'); } catch (_) { marked = null; }
    if (this._contactId !== contact.id) return;
    if (!Array.isArray(marked)) {
      this._view.set({ shown: false });
      return;
    }
    this._view.set({ shown: true, contactId: contact.id, mark: { takes: marked.some((person) => person.id === contact.id), errors: [] } });
  }

  async _save() {
    const mark = this._view.state.mark;
    mark.errors = [];
    try {
      await this._call('setHandOffs', this._contactId, mark.takes);
    } catch (err) {
      mark.takes = !mark.takes;
      mark.errors = PeopleTemplates.error(err);
    }
  }

  _call(method, ...args) {
    return AssistantTier.call({ call: (...callArgs) => this._page.call(...callArgs) }, `DelegationService.${method}`, args);
  }
}

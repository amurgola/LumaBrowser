import FieldForm from '../../../../core/llm-server/ui/js/forms/FieldForm.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class ContactProfileForm {
  static LABEL_WIDTH = '132px';
  static LEARN_LABEL = 'Suggest from conversations';
  static ROW = 'class="ext-form-row-inline ext-mt-8" style="align-items:center"';
  static LABEL = `class="luma-field-label" style="margin:0;flex:0 0 ${ContactProfileForm.LABEL_WIDTH}"`;
  static FIELD_CLASS = 'ext-hub-profile-field';
  static _detailCount = 0;

  static STYLE = '<style>'
    + `.ext-hub-profile .luma-field.${ContactProfileForm.FIELD_CLASS} { flex-direction: row; align-items: center; gap: var(--space-2); margin: var(--space-2) 0 0; }`
    + `.ext-hub-profile .${ContactProfileForm.FIELD_CLASS} > .luma-field-label { margin: 0; flex: 0 0 ${ContactProfileForm.LABEL_WIDTH}; }`
    + `.ext-hub-profile .${ContactProfileForm.FIELD_CLASS} > .luma-field-input, .ext-hub-profile .${ContactProfileForm.FIELD_CLASS} > .luma-field-select { flex: 1; min-width: 0; }`
    + '</style>';

  static MARKUP = ContactProfileForm.STYLE
    + '<div class="ext-hub-profile" style="margin:8px 0 4px 26px;padding:10px 12px;border:1px solid var(--border-soft);border-radius:var(--radius-md)" '
    + 'res-attr="{ \'data-profile\': contactId, \'data-kind\': kind }">'
    + '<div class="ext-form-row-inline" style="align-items:center">'
    + '<span class="luma-segmented" role="group" aria-label="Kind of contact" res="kinds" res-use="profileKind" res-container></span>'
    + '<span class="luma-field-help" style="margin:0">A business, an organisation or anyone not placed yet is general.</span></div>'
    + '<div res="contextChoice" res-use="profileContext" res-container></div>'
    + '<div data-role="priority" res-attr="{ hidden: !priority.shown }">'
    + '<div class="ext-form-row-inline ext-mt-8" style="align-items:center;flex-wrap:wrap">'
    + `<span ${ContactProfileForm.LABEL}>Priority</span>`
    + '<label class="luma-check" style="margin:0" title="What they send weighs more. Whether a message interrupts you still depends on what it says.">'
    + '<input type="checkbox" data-priority-flag res="priority.checked" res-onchange="res.priorityChange"> Matters more than most</label>'
    + '<span class="luma-field-help" style="margin:0" data-priority-why res="priority.why"></span>'
    + HubSettingsTemplates.button('Let the assistant decide', 'priorityReset', {
      title: 'Forget your answer and let the assistant work it out from their title and ties',
      data: { 'priority-reset': '' }, display: 'priority.userSet',
    })
    + '</div></div>'
    + '<div data-role="fields" res-scope></div>'
    + '<div data-role="details" res="details" res-use="profileDetail" res-container></div>'
    + `<div class="ext-mt-8">${HubSettingsTemplates.button('Add a detail', 'addDetail', { action: 'add-detail', title: 'A phone number, an address, where they work: anything with a label' })}</div>`
    + '<textarea class="luma-field-textarea ext-mt-8" data-profile-notes data-writing-help="Notes about a contact" res="notes" '
    + 'placeholder="Anything the assistant should know: how you get on, what they usually want, how to answer them" aria-label="Notes for the assistant"></textarea>'
    + '<div class="ext-mt-8" data-role="suggested" res-display="suggested.length > 0">'
    + '<div class="luma-field-help" style="margin:0">Suggested from conversations. Nothing here is kept unless you accept it.</div>'
    + '<div res="suggested" res-use="profileSuggestion" res-container></div></div>'
    + '<div class="ext-form-row-inline ext-mt-8">'
    + HubSettingsTemplates.button('Save', 'save', { action: 'save-profile', tone: 'primary' })
    + '<button type="button" class="luma-btn luma-btn--sm" data-action="learn" res="learnLabel" res-onclick="res.learn" res-attr="{ disabled: learnBusy }" '
    + 'title="Have the Hub\'s model read what this contact sent you and propose details. Nothing is saved until you accept it."></button>'
    + '</div></div>';

  static KIND = '<button type="button" data-action="kind" res-prop="label" res-onclick="res.pickKind" '
    + 'res-style="item.active ? \'active\' : \'\'" res-attr="{ \'data-kind\': item.kind, \'aria-pressed\': item.active ? \'true\' : \'false\' }"></button>';

  static CONTEXT = `<label ${ContactProfileForm.ROW} title="Mail and direct messages from this contact are filed under this context, whichever account they arrive in">`
    + `<span ${ContactProfileForm.LABEL}>Belongs to</span>`
    + '<select class="luma-field-select" data-profile-context aria-label="Context this contact belongs to" res-prop="value" res-options="options"></select></label>';

  static DETAIL = `<div class="ext-form-row-inline ext-mt-8" data-detail style="align-items:center">`
    + '<input type="text" class="luma-field-input" data-detail-label res-prop="label" placeholder="Phone, address, works at" aria-label="What this detail is" '
    + `style="flex:0 0 ${ContactProfileForm.LABEL_WIDTH}">`
    + '<input type="text" class="luma-field-input" data-detail-value res-prop="value" aria-label="The detail">'
    + HubSettingsTemplates.button('Remove', 'removeDetail', { action: 'remove-detail' })
    + '</div>';

  static SUGGESTION = '<div class="ext-form-row-inline ext-mt-8" style="align-items:center" res-attr="{ \'data-suggestion\': item.id }">'
    + '<span style="flex:1;min-width:0"><strong><span res-prop="label"></span>:</strong> <span res-prop="value"></span>'
    + '<span res-display="why"> <span class="luma-field-help" style="margin:0" res-prop="whyText"></span></span></span>'
    + HubSettingsTemplates.button('Accept', 'accept', { action: 'accept-suggestion' })
    + HubSettingsTemplates.button('Dismiss', 'dismiss', { action: 'dismiss-suggestion' })
    + '</div>';

  static TEMPLATES = {
    profileKind: ContactProfileForm.KIND,
    profileContext: ContactProfileForm.CONTEXT,
    profileDetail: ContactProfileForm.DETAIL,
    profileSuggestion: ContactProfileForm.SUGGESTION,
  };

  constructor(actions) {
    this._actions = actions;
    this._view = null;
    this._fields = null;
    this._kinds = [];
    this._host = null;
  }

  mount(host) {
    this._host = host;
    this._view = new ResonantView({
      markup: ContactProfileForm.MARKUP,
      templates: ContactProfileForm.TEMPLATES,
      state: {
        contactId: '', kind: '', kinds: [], contextChoice: [], details: [], notes: '', suggested: [],
        learnLabel: ContactProfileForm.LEARN_LABEL, learnBusy: false,
        priority: { shown: false, checked: false, why: '', userSet: false },
      },
      handlers: this._handlers(),
    }).mount(host);
    return this;
  }

  get host() {
    return this._host;
  }

  get contactId() {
    return this._view ? this._view.state.contactId : '';
  }

  show(contact, kinds, contexts = []) {
    const profile = contact.profile || {};
    this._kinds = kinds;
    this._view.set({
      contactId: contact.id,
      contextChoice: ContactProfileForm._contextChoice(contact, contexts),
      details: (profile.details || []).map((detail) => ContactProfileForm._detailRow(detail)),
      notes: profile.notes || '',
      suggested: (profile.suggested || []).map((suggestion) => ContactProfileForm._suggestionRow(suggestion)),
    });
    this._showKind(contact.kind, profile.fields || {});
  }

  read() {
    const typed = this.capture();
    const fields = {};
    for (const [key, value] of Object.entries(typed.fields)) fields[key] = String(value).trim();
    const details = typed.details.map((d) => ({ label: d.label.trim(), value: d.value.trim() })).filter((d) => d.label && d.value);
    const read = { kind: typed.kind, fields, details, notes: typed.notes.trim() };
    return typed.contextId == null ? read : { ...read, contextId: typed.contextId };
  }

  capture() {
    const state = this._view.state;
    const choice = state.contextChoice[0];
    return {
      kind: state.kind,
      fields: this._fields ? this._fields.values() : {},
      details: state.details.map((detail) => ({ label: detail.label, value: detail.value })),
      notes: state.notes,
      contextId: choice ? choice.value : null,
    };
  }

  restore(typed) {
    const state = this._view.state;
    this._showKind(typed.kind, typed.fields);
    this._view.set({ details: typed.details.map((detail) => ContactProfileForm._detailRow(detail)), notes: typed.notes });
    if (state.contextChoice[0] && typed.contextId != null) state.contextChoice[0].value = typed.contextId;
  }

  showPriority(contact) {
    const source = (contact && contact.prioritySource) || 'Unset';
    this._view.set({
      priority: contact
        ? { shown: true, checked: contact.isPriority === true, why: ContactProfileForm._priorityWhy(source, contact), userSet: source === 'User' }
        : { shown: false, checked: false, why: '', userSet: false },
    });
    this._view.flush();
  }

  setLearning(busy) {
    this._view.set({ learnBusy: busy, learnLabel: busy ? 'Reading what they sent you...' : ContactProfileForm.LEARN_LABEL });
    this._view.flush();
  }

  _handlers() {
    return {
      pickKind: (kind) => this._showKind(kind.kind, {}),
      addDetail: () => this._addDetail(),
      removeDetail: (detail) => this._view.state.details.splice(this._view.state.details.indexOf(detail), 1),
      save: () => this._actions.save(),
      learn: () => this._actions.learn(),
      accept: (suggestion) => this._actions.answer(suggestion.id, true),
      dismiss: (suggestion) => this._actions.answer(suggestion.id, false),
      priorityChange: () => this._actions.priority(this._view.state.priority.checked),
      priorityReset: () => this._actions.priority(null),
    };
  }

  _showKind(kindName, values) {
    const kind = this._kinds.find((k) => k.kind === kindName) || this._kinds[0] || { kind: kindName, fields: [] };
    this._view.set({
      kind: kind.kind,
      kinds: this._kinds.map((k) => ({ key: k.kind, kind: k.kind, label: k.label, active: k.kind === kind.kind })),
    });
    this._view.flush();
    this._fields = new FieldForm({
      fields: kind.fields.map((field) => ContactProfileForm._field(field, values[field.key] || '')),
      idPrefix: `ext-hub-profile-${this.contactId}`,
    }).mount(this._host.querySelector('[data-role="fields"]'));
  }

  _addDetail() {
    const details = this._view.state.details;
    details.push(ContactProfileForm._detailRow({ label: '', value: '' }));
    this._view.flush();
    const rows = this._host.querySelectorAll('[data-detail]');
    rows[rows.length - 1].querySelector('[data-detail-label]').focus();
  }

  static _field(field, value) {
    const common = { key: field.key, label: field.label, classes: ContactProfileForm.FIELD_CLASS };
    if (field.type === 'choice') {
      return { ...common, type: 'select', value, options: [{ value: '', label: 'Not set' }, ...field.options] };
    }
    return { ...common, type: 'text', value: ContactProfileForm._shown(field, value), placeholder: field.hint || '' };
  }

  static _shown(field, value) {
    return field.type === 'birthday' ? String(value).replace(/^--/, '') : value;
  }

  static _contextChoice(contact, contexts) {
    if (!contexts.length) return [];
    const implied = !contact.contextId && contact.homeContextId ? contexts.find((c) => c.id === contact.homeContextId) : null;
    const options = [{ value: '', label: implied ? `Not set (${implied.name}, from the relation)` : 'Not set' }]
      .concat(contexts.map((c) => ({ value: c.id, label: c.name })));
    return [{ key: 'context', value: contact.contextId || '', options }];
  }

  static _detailRow(detail) {
    ContactProfileForm._detailCount += 1;
    return { key: `detail-${ContactProfileForm._detailCount}`, label: detail.label || '', value: detail.value || '' };
  }

  static _suggestionRow(suggestion) {
    return {
      key: suggestion.id, id: suggestion.id, label: suggestion.label || '', value: suggestion.value || '',
      why: suggestion.why || '', whyText: suggestion.why ? `(${suggestion.why})` : '',
    };
  }

  static _priorityWhy(source, contact) {
    if (source === 'User') return 'Set by you.';
    if (source === 'Inferred') {
      const reason = contact.priorityReason || (contact.isPriority ? 'their title or tie to you' : 'nothing suggests it');
      return `Inferred${contact.isPriority ? '' : ', not a priority'}: ${reason}. Tick or untick to decide yourself.`;
    }
    return 'Not decided yet. The assistant will infer it from their title and ties, or you can decide now.';
  }
}

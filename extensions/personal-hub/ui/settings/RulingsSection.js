import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class RulingsSection extends HubSection {
  static HOST_ID = 'rulSection';

  static GROUPS = [
    { origins: ['Correction', 'User'], title: 'Yours', empty: 'None yet. Corrections you make on a card and rulings you add land here.' },
    { origins: ['Profile'], title: 'From your profile', empty: 'No profile imported.' },
    { origins: ['Default'], title: 'Built in', empty: '' },
  ];

  static FORM_LISTS = [
    { key: 'severities', label: 'How serious' },
    { key: 'messageKinds', label: 'Kind of message' },
    { key: 'timeWindows', label: 'When' },
    { key: 'focusStates', label: 'Focus' },
  ];

  static OUTCOME_WORDS = {
    Interrupt: 'Interrupts you',
    Debrief: 'Waits for task end',
    Digest: 'Next digest',
    Drop: 'Dropped',
  };

  static FROM_CHOICES = [
    { value: '', label: 'Anyone' },
    { value: 'priority', label: 'Any priority contact' },
    { value: 'not-priority', label: 'Someone who is not a priority contact' },
  ];

  static BOX = 'border:1px solid var(--border-soft);border-radius:var(--radius-md);padding:10px 12px';

  static _formRow(label, control, labelProp = '') {
    return '<div class="ext-form-row-inline ext-mt-8" style="align-items:flex-start;flex-wrap:wrap">'
      + `<span class="luma-field-label" style="margin:0;flex:0 0 120px"${labelProp ? ` res-prop="${labelProp}"` : ''}>${label}</span>`
      + `<div style="flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:4px 12px">${control}</div></div>`;
  }

  static _select(field, variable, options, label) {
    return `<select class="luma-field-select" data-add="${field}" aria-label="${label}" res="${variable}" res-options="${options}"></select>`;
  }

  static MARKUP = `
    <h4 class="luma-section-label">Rulings</h4>
    <div class="luma-field-help">How the assistant decides what may interrupt you. The most specific ruling that fits a message decides; yours and your corrections come before your profile, and your profile before the built-in ones. No ruling can make a person always interrupt: what they write still decides.</div>
    <div class="ext-mt-8" id="ext-hub-rulList" res="groups" res-use="rulGroup" res-empty="rulOff" res-container></div>
    ${HubSettingsTemplates.buttons(HubSettingsTemplates.button('Add a ruling', 'toggleForm', {
      id: 'ext-hub-rulAddBtn', attrs: 'hidden: !listed, \'aria-controls\': \'ext-hub-rulAddForm\', \'aria-expanded\': formOpen ? \'true\' : \'false\'',
    }))}
    <div id="ext-hub-rulAddForm" class="ext-mt-8" res-attr="{ hidden: !formOpen }">
      <div style="${RulingsSection.BOX}">
        <div class="luma-field-help" style="margin:0">When two things meet and the assistant chose wrong, say what should happen. Leave a choice empty to mean any. A ruling that interrupts must say how serious or what kind of message.</div>
        ${RulingsSection._formRow('Context', RulingsSection._select('context', 'addContext', 'contextOptions', 'Context'))}
        ${RulingsSection._formRow('From', RulingsSection._select('from', 'addFrom', 'fromOptions', 'From'))}
        <div style="display:contents" res="addLists" res-use="rulAddList" res-container></div>
        ${RulingsSection._formRow('Then', RulingsSection._select('outcome', 'addOutcome', 'outcomeOptions', 'What happens'))}
        ${RulingsSection._formRow('Note', '<input type="text" class="luma-field-input" data-add="note" placeholder="Why, in your words" aria-label="Note" res="addNote">')}
        <div class="luma-form-err ext-mt-8" data-add="error" role="alert" res="addError"></div>
        <div class="ext-form-row-inline ext-mt-8">
          <button type="button" class="luma-btn luma-btn--sm" data-add-action="save" res-onclick="res.addRuling">Add ruling</button>
          <button type="button" class="luma-btn luma-btn--sm" data-add-action="cancel" res-onclick="res.toggleForm">Cancel</button>
        </div>
      </div>
    </div>
    <h4 class="luma-section-label ext-mt-8">Import a profile</h4>
    <div class="luma-field-help">A profile file holds your answers: the order of your contexts, who matters more than most, your rulings and settings. Pick one to see what it would change before anything is saved. Rulings you changed by hand and priorities you set yourself are kept.</div>
    <div class="ext-form-row-inline ext-mt-8" style="align-items:center" res="fileInputs" res-use="rulFileInput" res-container></div>
    <div class="luma-form-err ext-mt-8" id="ext-hub-rulFileErr" role="alert" res="fileError"></div>
    <div id="ext-hub-rulPlan" class="ext-mt-8" res="planZone" res-use="rulPlan" res-use-by="kind" res-container></div>`;

  static GROUP = '<div class="ext-mt-8" res-attr="{ \'data-group\': item.title }">'
    + '<div class="luma-field-label" style="margin:0 0 4px" res-prop="title"></div>'
    + '<div style="display:contents" res-prop="rulings" res-use="rulRuling"></div>'
    + '<div class="luma-field-help" style="margin:0" res-prop="emptyText" res-display="rulings.length === 0"></div>'
    + '</div>';

  static RULING = '<div style="padding:8px 0;border-top:1px solid var(--border-soft)" res-attr="{ \'data-ruling\': item.id }">'
    + '<div class="ext-form-row-inline" style="align-items:flex-start">'
    + '<label class="luma-check" style="margin:2px 0 0" res-attr="{ title: item.switchTitle }">'
    + '<input type="checkbox" data-rul="enabled" aria-label="Use this ruling" res-prop="enabled" res-onchange="res.setEnabled"></label>'
    + '<div res-attr="{ style: item.headStyle }"><div style="font-weight:500" res-prop="head"></div>'
    + '<div class="luma-field-help" style="margin:2px 0 0" res-prop="detail"></div></div>'
    + '<span style="display:contents" res-prop="outcomeControl" res-use="rulOutcome"></span>'
    + '<span style="display:contents" res-prop="removeControl" res-use="rulRemove"></span>'
    + '</div>'
    + '<div class="luma-form-err" data-rul="error" role="alert" res-prop="error"></div>'
    + '</div>';

  static OUTCOME = '<select class="luma-field-select" data-rul="outcome" aria-label="What happens" style="max-width:220px" '
    + 'res-prop="outcome" res-options="options" res-onchange="res.setOutcome"></select>';

  static REMOVE = '<button type="button" class="luma-btn luma-btn--sm" data-rul="remove" res-onclick="res.remove">Remove</button>';

  static ADD_LIST = RulingsSection._formRow('', '<span style="display:contents" res-prop="boxes" res-use="rulAddBox"></span>', 'label');

  static ADD_BOX = '<label class="luma-check" style="margin:0">'
    + '<input type="checkbox" res-prop="checked" res-attr="{ \'data-add-list\': item.list, value: item.value }"> <span res-prop="label"></span></label>';

  static FILE_INPUT = '<input type="file" id="ext-hub-rulFile" accept=".json,application/json" aria-label="Profile file" res-onchange="res.pickFile">';

  static PLAN = `<div style="${RulingsSection.BOX}" data-role="plan">`
    + '<div style="font-weight:500">What this profile would change</div>'
    + '<div style="display:contents" res-prop="sections" res-use="rulPlanPart" res-use-by="kind"></div>'
    + '<div class="ext-form-row-inline ext-mt-8">'
    + '<button type="button" class="luma-btn luma-btn--sm" data-plan="apply" res-onclick="res.apply">Import</button>'
    + '<button type="button" class="luma-btn luma-btn--sm" data-plan="cancel" res-onclick="res.cancelImport">Cancel</button>'
    + '</div></div>';

  static DONE = '<div class="luma-callout" role="status" res-prop="text"></div>';

  static PLAN_BLOCK = '<div class="ext-mt-8"><div class="luma-field-label" style="margin:0" res-prop="title"></div>'
    + '<div style="display:contents" res-prop="lines" res-use="rulPlanLine"></div></div>';

  static HELP_LINE = '<div class="luma-field-help" style="margin:2px 0 0" res-prop="text"></div>';

  static PLAN_PEOPLE = '<div class="ext-mt-8"><div class="luma-field-label" style="margin:0">People</div>'
    + '<div style="display:contents" res-prop="people" res-use="rulPerson" res-use-by="kind"></div></div>';

  static PLAN_CONTACTS = '<datalist id="ext-hub-rulContacts" res-prop="names" res-use="rulContactName"></datalist>';

  static PERSON_ASKED = (control) => '<div class="ext-mt-8" res-attr="{ \'data-person\': item.personKey }">'
    + RulingsSection.HELP_LINE
    + '<div class="ext-form-row-inline" style="align-items:center;gap:8px;margin-top:4px">'
    + `<span class="luma-field-help" style="margin:0">Who is this?</span>${control}</div>`
    + '<div class="luma-field-help" data-pick-error style="margin:2px 0 0" res-prop="pickError"></div></div>';

  static PICK_ATTRS = 'res-prop="pick" res-onchange="res.pick" res-attr="{ \'data-pick\': item.personKey, \'aria-label\': item.label }"';

  static TEMPLATES = {
    rulOff: '<div class="luma-empty luma-empty--plain">Rulings show here once the assistant is on.</div>',
    rulGroup: RulingsSection.GROUP,
    rulRuling: RulingsSection.RULING,
    rulOutcome: RulingsSection.OUTCOME,
    rulRemove: RulingsSection.REMOVE,
    rulAddList: RulingsSection.ADD_LIST,
    rulAddBox: RulingsSection.ADD_BOX,
    rulFileInput: RulingsSection.FILE_INPUT,
    rulPlan: RulingsSection.PLAN,
    'rulPlan:done': RulingsSection.DONE,
    rulPlanPart: RulingsSection.PLAN_BLOCK,
    'rulPlanPart:people': RulingsSection.PLAN_PEOPLE,
    'rulPlanPart:contacts': RulingsSection.PLAN_CONTACTS,
    rulPlanLine: RulingsSection.HELP_LINE,
    rulContactName: '<option res-attr="{ value: item.value }"></option>',
    rulPerson: RulingsSection.HELP_LINE,
    'rulPerson:select': RulingsSection.PERSON_ASKED(`<select class="luma-field-select" style="max-width:260px" res-options="choices" ${RulingsSection.PICK_ATTRS}></select>`),
    'rulPerson:text': RulingsSection.PERSON_ASKED('<input type="text" class="luma-field-input" list="ext-hub-rulContacts" '
      + `placeholder="Start typing a contact's name" style="max-width:260px" ${RulingsSection.PICK_ATTRS}>`),
  };

  constructor(tab) {
    super(tab);
    this._entries = [];
    this._profile = null;
    this._plan = null;
    this._picks = {};
    this._files = 0;
  }

  html() {
    return HubSettingsTemplates.host(RulingsSection.HOST_ID);
  }

  bind(container) {
    super.bind(container);
    this._mountView(RulingsSection.HOST_ID, {
      markup: RulingsSection.MARKUP,
      templates: RulingsSection.TEMPLATES,
      state: {
        groups: [], listed: false, formOpen: false,
        addContext: '', addFrom: '', addOutcome: '', addNote: '', addError: '',
        contextOptions: [], fromOptions: [], outcomeOptions: [], addLists: [],
        fileInputs: [this._fileInput()], fileError: '', planZone: [],
      },
      handlers: {
        setEnabled: (ruling) => this._change(ruling.id, 'RubricService.setEnabled', [ruling.id, ruling.enabled]),
        setOutcome: (control) => this._change(control.rulingId, 'RubricService.setOutcome', [control.rulingId, control.outcome]),
        remove: (control) => this._change(control.rulingId, 'RubricService.remove', [control.rulingId]),
        toggleForm: () => this._toggleForm(),
        addRuling: () => this._addRuling(),
        pickFile: (_item, event) => this._readFile(event.target.files && event.target.files[0]),
        pick: (person) => this._pick(person),
        apply: () => this._applyProfile(),
        cancelImport: () => this._cancelImport(),
      },
    });
  }

  async load() {
    if (!this._view) return;
    await this._list();
  }


  async _list(errors = {}) {
    let entries = null;
    try { entries = await this._assistant('RubricService.list'); } catch (_) { entries = null; }
    this._entries = Array.isArray(entries) ? entries : null;
    this._view.set({ listed: !!this._entries, groups: this._entries ? this._groups(errors) : [] });
    this._view.flush();
  }

  _groups(errors) {
    return RulingsSection.GROUPS
      .map((group) => ({ group, entries: this._entries.filter((entry) => group.origins.includes(entry.ruling.origin)) }))
      .filter(({ group, entries }) => entries.length || group.empty)
      .map(({ group, entries }) => ({
        key: group.title, title: group.title, emptyText: entries.length ? '' : group.empty,
        rulings: entries.map((entry) => RulingsSection._ruling(entry, errors[entry.ruling.id] || '')),
      }));
  }

  static _ruling(entry, error) {
    const { ruling } = entry;
    const off = !ruling.enabled;
    const origin = entry.changed ? `${entry.origin}, changed by you` : entry.origin;
    const said = ruling.outcome && !ruling.firstAction ? '' : entry.then;
    const own = ruling.origin === 'Correction' || ruling.origin === 'User';
    return {
      key: ruling.id,
      id: ruling.id,
      enabled: !off,
      switchTitle: off ? 'Off: the assistant ignores this ruling' : 'On',
      headStyle: `flex:1;min-width:0${off ? ';color:var(--text-secondary)' : ''}`,
      head: `${ruling.label && ruling.origin !== 'Default' ? `${ruling.label}: ` : ''}${entry.when}${off ? ' (off)' : ''}`,
      detail: [said, entry.note, own ? '' : origin].filter(Boolean).map(RulingsSection._period).join(' '),
      outcomeControl: ruling.outcome ? [{ key: 'outcome', rulingId: ruling.id, outcome: ruling.outcome, options: RulingsSection._outcomes(ruling.outcome) }] : [],
      removeControl: entry.removable ? [{ key: 'remove', rulingId: ruling.id }] : [],
      error,
    };
  }

  static _outcomes(current) {
    const offered = Object.entries(RulingsSection.OUTCOME_WORDS);
    const options = Object.keys(RulingsSection.OUTCOME_WORDS).includes(current) ? offered : [[current, 'As the profile says'], ...offered];
    return options.map(([value, label]) => ({ value, label }));
  }

  async _change(id, method, args) {
    try {
      await this._assistant(method, args);
      await this._list();
    } catch (err) {
      await this._list({ [id]: (err && err.message) || String(err) });
    }
  }


  async _toggleForm() {
    if (this._view.state.formOpen) {
      this._view.state.formOpen = false;
      return;
    }
    let choices;
    try {
      choices = await this._assistant('RubricService.choices');
    } catch (err) {
      this._tab.notify((err && err.message) || String(err), false);
      return;
    }
    this._view.set(RulingsSection._emptyForm(choices));
    this._view.flush();
  }

  static _emptyForm(choices) {
    const contextOptions = [{ value: '', label: 'Any context' }, ...choices.contexts];
    const fromOptions = [...RulingsSection.FROM_CHOICES, ...choices.people];
    const first = (options) => (options.length ? String(options[0].value) : '');
    return {
      formOpen: true, addError: '', addNote: '',
      contextOptions, fromOptions, outcomeOptions: choices.outcomes,
      addContext: first(contextOptions), addFrom: first(fromOptions), addOutcome: first(choices.outcomes),
      addLists: RulingsSection.FORM_LISTS.map(({ key, label }) => ({
        key, list: key, label,
        boxes: choices[key].map((option) => ({ key: String(option.value), list: key, value: option.value, label: option.label, checked: false })),
      })),
    };
  }

  async _addRuling() {
    try {
      await this._assistant('RubricService.add', [RulingsSection._readForm(this._view.state)]);
    } catch (err) {
      this._view.state.addError = (err && err.message) || String(err);
      return;
    }
    this._view.state.formOpen = false;
    await this.load();
  }

  static _readForm(state) {
    const ticked = (key) => state.addLists.find((list) => list.key === key).boxes.filter((box) => box.checked).map((box) => box.value);
    const conditions = Object.fromEntries(RulingsSection.FORM_LISTS.map(({ key }) => [key, ticked(key)]));
    if (state.addContext) conditions.contexts = [state.addContext];
    if (state.addFrom === 'priority' || state.addFrom === 'not-priority') conditions.personIsPriority = state.addFrom === 'priority';
    else if (state.addFrom) conditions.persons = [state.addFrom];
    return { conditions, outcome: state.addOutcome, note: state.addNote.trim() };
  }


  async _readFile(file) {
    this._clearImport();
    if (!file) return;
    try {
      this._profile = await this._assistant('ProfileImporter.read', [await file.text()]);
      this._plan = await this._assistant('ProfileImporter.plan', [this._profile, { people: this._picks }]);
    } catch (err) {
      this._profile = null;
      this._showFileError(err);
      return;
    }
    this._showPlan();
  }

  _clearImport() {
    this._profile = null;
    this._plan = null;
    this._picks = {};
    this._view.set({ fileError: '', planZone: [] });
    this._view.flush();
  }

  _cancelImport() {
    this._clearImport();
    this._view.state.fileInputs = [this._fileInput()];
  }

  _fileInput() {
    this._files += 1;
    return { key: `file-${this._files}` };
  }

  _showFileError(err) {
    this._view.state.fileError = (err && err.message) || String(err);
    this._view.flush();
  }

  _showPlan() {
    this._view.state.planZone = [{ key: 'plan', kind: '', sections: RulingsSection._planSections(this._plan) }];
    this._view.flush();
  }

  static _planSections(plan) {
    const ready = plan.rulings.filter((ruling) => ruling.ready);
    const skipped = plan.rulings.filter((ruling) => !ruling.ready);
    const block = (title, lines) => (lines.length ? [{ key: title, kind: '', title, lines: lines.map((text, index) => ({ key: String(index), text })) }] : []);
    const names = [...new Set((plan.contacts || []).map((contact) => contact.name).filter(Boolean))];
    return [
      ...block('Context order, highest first', [plan.contexts.map((c) => (c.contextId ? c.name : `${c.name} (new)`)).join(', '), 'Your other contexts keep their order after these.']),
      ...(plan.people.length ? [{ key: 'people', kind: 'people', people: plan.people.map(RulingsSection._person) }] : []),
      ...(names.length ? [{ key: 'contacts', kind: 'contacts', names: names.map((name) => ({ key: name, value: name })) }] : []),
      ...block('Rulings it saves', ready.map((ruling) => `${ruling.label ? `${ruling.label}: ` : ''}${ruling.when}. ${ruling.then}.`)),
      ...block('Rulings it skips', skipped.map((ruling) => `${ruling.label || ruling.id}: skipped, because ${ruling.missing.join(' and ')}.`)),
      ...block('Settings it changes', plan.settings.length ? [plan.settings.map(RulingsSection._settingWords).join(', ')] : []),
      ...block('Recurring tasks', plan.recurringTasks.length ? [plan.recurringTasks.join(', ')] : []),
    ];
  }

  static _person(person) {
    const text = RulingsSection._personLine(person);
    if (person.contactId && !person.chosen) return { key: person.key, kind: '', text };
    const several = person.choices && person.choices.length > 1;
    const asked = { key: person.key, personKey: person.key, text, label: `Who is ${person.key}?`, pickError: '' };
    if (!several) return { ...asked, kind: 'text', pick: person.chosen ? person.name : '' };
    const choices = [{ value: '', label: 'Nobody yet' }, ...person.choices.map((choice) => ({ value: choice.id, label: choice.name }))];
    return { ...asked, kind: 'select', choices, pick: person.choices.some((choice) => choice.id === person.contactId) ? person.contactId : '' };
  }

  static _personLine(person) {
    const flag = person.isPriority === null || person.isPriority === undefined ? '' : (person.isPriority ? ' Matters more than most.' : ' Not a priority.');
    if (!person.contactId) {
      const why = person.candidates.length ? `${person.candidates.length} contacts match` : 'no contact matches';
      return `${person.key}: not found, ${why}. Until you choose who this is, rulings that name them are skipped.`;
    }
    const kept = person.keepsYourChoice ? ' You set this yourself, so your answer stays.' : '';
    return `${person.key}: ${person.name}${person.chosen ? ', chosen by you' : ''}.${flag}${kept}`;
  }

  async _pick(person) {
    if (!this._profile) return;
    const typed = String(person.pick || '').trim();
    const contactId = person.kind === 'select' ? typed : RulingsSection._contactNamed(typed, this._plan.contacts);
    if (typed && !contactId) {
      person.pickError = RulingsSection._sameName(typed, this._plan.contacts)
        ? `More than one contact is called ${typed}. Merge them under People first, or choose another.`
        : `No contact is called ${typed}.`;
      this._view.flush();
      return;
    }
    if (contactId) this._picks[person.personKey] = contactId;
    else delete this._picks[person.personKey];
    try {
      this._plan = await this._assistant('ProfileImporter.plan', [this._profile, { people: this._picks }]);
    } catch (err) {
      this._showFileError(err);
      return;
    }
    this._showPlan();
  }

  static _contactNamed(name, contacts) {
    const found = (contacts || []).filter((contact) => String(contact.name).toLowerCase() === name.toLowerCase());
    return found.length === 1 ? found[0].id : '';
  }

  static _sameName(name, contacts) {
    return (contacts || []).filter((contact) => String(contact.name).toLowerCase() === name.toLowerCase()).length > 1;
  }

  static _period(text) {
    return /[.!?]$/.test(text) ? text : `${text}.`;
  }

  static _settingWords(key) {
    return String(key).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  }

  async _applyProfile() {
    let report;
    try {
      report = await this._assistant('ProfileImporter.apply', [this._profile, { people: this._picks }]);
    } catch (err) {
      this._showFileError(err);
      return;
    }
    this._cancelImport();
    const skipped = report.rulingsSkipped.length ? ` ${report.rulingsSkipped.length} skipped.` : '';
    const saved = report.rulingsSaved.length;
    this._view.state.planZone = [{ key: 'done', kind: 'done', text: `Profile imported: ${saved} ruling${saved === 1 ? '' : 's'} saved.${skipped}` }];
    await this.load();
  }

  async _assistant(method, args = []) {
    const reply = await this.call('assistant', method, args);
    return reply && typeof reply === 'object' && 'result' in reply ? reply.result : reply;
  }
}

import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import DelegationStyles from './DelegationStyles.js';
import DelegationWords from './DelegationWords.js';

export default class TaskDelegation {
  static MINUTE_MS = 60000;
  static CHECK_BACK_CHOICES = [15, 30, 60, 120, 240, 1440, 2880];
  static SOMEONE_ELSE = '__else__';
  static REMEMBERED = 'They will be offered for hand-offs from now on.';
  static MODES = [
    { mode: 'ReachOut', label: 'Ask them for me' },
    { mode: 'WatchOnly', label: 'I already asked them' },
  ];
  static LOADING = 'loading';
  static FORM = 'form';
  static HANDED_OFF = 'handedOff';
  static FAILED = 'failed';

  static MARKUP = '<h4 class="hub-section-label" res-display="mode === \'form\' || mode === \'handedOff\'">Hand off</h4>'
    + '<div class="hub-handoff" res-display="mode === \'handedOff\'">'
    + '<div class="hub-handoff-state" res="handedOff.state"></div>'
    + '<div class="hub-handoff-notice" role="alert" res-display="handedOff.blocked">'
    + '<div class="hub-handoff-notice-title" res="handedOff.noticeTitle"></div><div res="handedOff.noticeText"></div></div>'
    + '<div class="hub-handoff-actions"><button type="button" class="hub-btn" res-onclick="res.takeBack">Take it back</button></div>'
    + '<div class="hub-error" role="alert" res="error"></div></div>'
    + '<div class="hub-handoff" res-display="mode === \'form\'">'
    + '<div class="hub-handoff-row"><label>Who</label>'
    + '<select class="hub-handoff-who" aria-label="Who" res="choice.who" res-options="whoOptions" res-onchange="res.pickWho"></select></div>'
    + '<div class="hub-handoff-row" res-display="choice.who === \'__else__\'"><label></label>'
    + '<select class="hub-handoff-else" aria-label="Someone else" res="choice.other" res-options="otherOptions"></select></div>'
    + `<div class="hub-handoff-hint" res-display="choice.who === '__else__'">${TaskDelegation.REMEMBERED}</div>`
    + '<div class="hub-handoff-row"><label>How</label>'
    + '<div class="hub-seg hub-handoff-mode" role="radiogroup" aria-label="How" res="modes" res-use="mode" res-container></div></div>'
    + '<div class="hub-handoff-row is-top" res-display="choice.mode === \'ReachOut\'"><label>Message</label>'
    + '<textarea class="hub-handoff-message" aria-label="What the assistant sends" data-writing-help="Hand-off message" '
    + 'data-writing-prompt="The text is a message sent in the writer\'s name to the person a task is handed to." res="choice.message"></textarea></div>'
    + '<div class="hub-handoff-row"><label>Check back</label>'
    + '<select class="hub-handoff-when" aria-label="Check back" res="choice.minutes" res-options="checkBackOptions"></select></div>'
    + '<div class="hub-handoff-actions"><button type="button" class="hub-btn hub-handoff-submit" '
    + 'res-attr="{ disabled: busy || !choice.mode || !(choice.who === \'__else__\' ? choice.other : choice.who) }" res-onclick="res.handOff">Hand off</button></div>'
    + '<div class="hub-error" role="alert" res="error"></div></div>'
    + '<div class="hub-error" role="alert" res="error" res-display="mode === \'failed\'"></div>';

  static MODE_BUTTON = '<button type="button" role="radio" res-prop="label" res-style="on ? \'is-on\' : \'\'" '
    + 'res-attr="{ \'data-mode\': item.mode, \'aria-checked\': item.on ? \'true\' : \'false\' }" res-onclick="res.pickMode"></button>';

  constructor(container, host, { onChange = () => {} } = {}) {
    this._container = container;
    this._host = host;
    this._onChange = onChange;
    this._draft = null;
    this._open = null;
    this._view = null;
  }

  async open(taskId) {
    DelegationStyles.ensure(this._container.ownerDocument);
    this._taskId = taskId;
    this._ensureView();
    try {
      this._draft = await this._call('draftFor', [taskId]);
      this._view.set(this._draft.open ? this._handedOffState(this._draft.open) : this._formState());
    } catch (err) {
      this._view.set({ mode: TaskDelegation.FAILED, error: String((err && err.message) || err) });
    }
    await this._view.settled();
  }

  _ensureView() {
    if (this._view) return;
    this._view = new ResonantView({
      markup: TaskDelegation.MARKUP,
      templates: { mode: TaskDelegation.MODE_BUTTON },
      state: {
        mode: TaskDelegation.LOADING, error: '', busy: false,
        handedOff: { state: '', blocked: false, noticeTitle: '', noticeText: '' },
        choice: { who: '', other: '', mode: '', minutes: '', message: '' },
        whoOptions: [], otherOptions: [], checkBackOptions: [], modes: [],
      },
      handlers: {
        pickWho: () => this._pickWho(),
        pickMode: (row) => this._pickMode(row.mode),
        handOff: () => this._handOff(),
        takeBack: () => this._takeBack(),
      },
    }).mount(this._container);
  }


  _handedOffState(row) {
    this._open = row;
    return {
      mode: TaskDelegation.HANDED_OFF,
      error: '',
      busy: false,
      handedOff: {
        state: `With ${row.personName}. ${DelegationWords.status(row)}.`,
        blocked: !!row.handoffBlocked,
        noticeTitle: `Not sent to ${row.personName}`,
        noticeText: `${row.blockedText} Tell them yourself; the assistant is watching for their reply.`,
      },
    };
  }


  _formState() {
    const suggested = this._suggestedPerson();
    return {
      mode: TaskDelegation.FORM,
      error: '',
      busy: false,
      whoOptions: this._whoOptions(),
      otherOptions: [{ value: '', label: 'Choose from everyone' }, ...(this._draft.others || []).map((person) => TaskDelegation._personOption(person))],
      checkBackOptions: this._checkBackOptions(),
      modes: TaskDelegation.MODES.map(({ mode, label }) => ({ key: mode, mode, label, on: false })),
      choice: {
        who: suggested.fromOthers ? TaskDelegation.SOMEONE_ELSE : suggested.contactId,
        other: suggested.fromOthers ? suggested.contactId : '',
        mode: '',
        minutes: String(this._draft.suggestion.minutes),
        message: this._draft.message || '',
      },
    };
  }

  _whoOptions() {
    const people = (this._draft.people || []).map((person) => TaskDelegation._personOption(person));
    const others = this._draft.others || [];
    return [{ value: '', label: 'Choose a person' }, ...people, ...(others.length ? [{ value: TaskDelegation.SOMEONE_ELSE, label: 'Someone else...' }] : [])];
  }

  static _personOption(person) {
    return { value: person.id, label: person.label || person.name || 'Unnamed contact' };
  }

  _pickWho() {
    const choice = this._view.state.choice;
    if (choice.who === TaskDelegation.SOMEONE_ELSE) choice.other = '';
  }

  _pickMode(mode) {
    this._view.state.choice.mode = mode;
    for (const row of this._view.state.modes) row.on = row.mode === mode;
  }

  _suggestedPerson() {
    const contactId = this._draft.contactId || '';
    const fromOthers = !!contactId && (this._draft.others || []).some((person) => person.id === contactId);
    const marked = (this._draft.people || []).some((person) => person.id === contactId);
    return { contactId: marked || fromOthers ? contactId : '', fromOthers };
  }

  _checkBackOptions() {
    const suggested = this._draft.suggestion.minutes;
    const minutes = [suggested, ...TaskDelegation.CHECK_BACK_CHOICES.filter((choice) => choice !== suggested)];
    return minutes.map((choice) => ({ value: String(choice), label: this._checkBackLabel(choice, choice === suggested) }));
  }

  _checkBackLabel(minutes, suggested) {
    const back = DelegationWords.clock(new Date(Date.now() + minutes * TaskDelegation.MINUTE_MS).toISOString());
    return `In ${DelegationWords.duration(minutes)}, back by ${back}${suggested ? ' (suggested)' : ''}`;
  }


  async _handOff() {
    const state = this._view.state;
    const fromOthers = state.choice.who === TaskDelegation.SOMEONE_ELSE;
    const contactId = fromOthers ? state.choice.other : state.choice.who;
    const { mode, minutes, message } = state.choice;
    state.busy = true;
    try {
      await this._call('delegate', [{
        taskId: this._taskId, contactId, mode, severity: this._draft.severity,
        checkBackAt: new Date(Date.now() + Number(minutes) * TaskDelegation.MINUTE_MS).toISOString(),
        message: mode === 'ReachOut' ? message.trim() : '',
      }]);
      const markError = fromOthers ? await this._call('setHandOffs', [contactId, true]).then(() => null, (err) => err) : null;
      await this.open(this._taskId);
      this._onChange();
      if (markError) this._showError(markError);
    } catch (err) {
      state.busy = false;
      this._showError(err);
    }
  }

  async _takeBack() {
    try {
      await this._call('takeOver', [this._open.id]);
      await this.open(this._taskId);
      this._onChange();
    } catch (err) {
      this._showError(err);
    }
  }

  _call(method, args) {
    return this._host.call('assistant', `DelegationService.${method}`, args);
  }

  _showError(err) {
    this._view.state.error = String((err && err.message) || err);
  }
}

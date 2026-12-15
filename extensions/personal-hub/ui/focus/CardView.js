import CardInputView from './CardInputView.js';

export default class CardView {
  static CORRECTIONS = ['correction.shouldHaveInterrupted', 'correction.shouldHaveWaited'];
  static UNNUMBERED = [...CardView.CORRECTIONS, 'BlockSender'];
  static INPUT_ACTION = 'input';
  static SKIP_ACTION = 'skip';
  static ESCAPE_ACTIONS = [CardView.SKIP_ACTION, 'finish'];
  static REMIND_ASK = 'remindTomorrow';
  static KIND_LABELS = {
    Interrupt: 'Break-in',
    OverdueDelegation: 'Hand-off overdue',
    Ruling: 'Needs your answer',
    ResurfacedTask: 'Came back',
    Delegation: 'Handed off',
    Debrief: 'While you were away',
    EndNote: 'Session over',
    NextTask: 'Next',
  };

  constructor({ card, answer, openUrl = () => {}, now = () => new Date() }) {
    this._card = card;
    this._answer = answer;
    this._openUrl = openUrl;
    this._now = now;
    this._input = null;
  }

  row() {
    const card = this._card;
    return {
      key: `card:${card.id}`,
      kind: 'card',
      cardId: card.id,
      cardKind: card.kind,
      titleId: CardView._titleId(card),
      parts: [this._labelPart(), this._titlePart(), this._linesPart(), this._whyPart(), this._evidencePart(), ...this._answers(), this._correctionsPart()]
        .filter(Boolean),
    };
  }

  cardAction(action) {
    this._pick(action.id);
  }

  openEvidence(entry) {
    this._openUrl(entry.url);
  }

  submitInput() {
    if (this._input) this._input.submitInput();
  }

  inputKey(part, event) {
    if (this._input) this._input.inputKey(part, event);
  }

  choose(option) {
    if (this._input) this._input.choose(option);
  }

  focusTarget(root) {
    const box = this._input ? this._input.focusTarget(root) : null;
    if (this._isNoteCard() && box) return box;
    const primary = root.querySelector('.hub-fx-actions .hub-primary');
    if (primary) return primary;
    if (box) return box;
    return root.querySelector('.hub-fx-choice') || root.querySelector('.hub-fx-actions button');
  }

  keys() {
    const keys = {};
    const own = this._ownActions();
    const primary = own.find((action) => action.primary);
    if (primary) keys.Enter = () => this._pick(primary.id);
    const escape = own.find((action) => CardView.ESCAPE_ACTIONS.includes(action.id));
    if (escape) keys.Escape = () => this._answer(escape.id, null);
    this._numbered().forEach((action, index) => { keys[String(index + 1)] = () => this._pick(action.id); });
    return keys;
  }

  _pick(actionId) {
    const typed = this._input && !CardView.CORRECTIONS.includes(actionId) ? this._input.typedText() : null;
    this._answer(actionId, typed);
  }

  _isNoteCard() {
    const { kind, producer, links } = this._card;
    if (kind === 'EndNote' && producer === 'Focus') return true;
    return kind === 'NextTask' && producer === 'Pulse' && !!links && links.ask === CardView.REMIND_ASK;
  }

  static _titleId(card) {
    return `hub-fx-card-${card.id}`;
  }

  _labelPart() {
    const label = CardView.KIND_LABELS[this._card.kind];
    return label ? { key: 'label', kind: 'label', text: label } : null;
  }

  _titlePart() {
    return { key: 'title', kind: 'title', text: this._card.title || '', elementId: CardView._titleId(this._card) };
  }

  _linesPart() {
    const lines = (this._card.lines || []).filter(Boolean);
    if (!lines.length) return null;
    return { key: 'lines', kind: 'lines', lines: lines.map((line, index) => ({ key: String(index), text: String(line) })) };
  }

  _whyPart() {
    return this._card.why ? { key: 'why', kind: 'why', text: `Why you are seeing this: ${this._card.why}` } : null;
  }

  _evidencePart() {
    const evidence = this._card.evidence || [];
    if (!evidence.length) return null;
    return {
      key: 'evidence',
      kind: 'evidence',
      entries: evidence.map((entry, index) => ({ key: String(index), source: entry.source || '', text: entry.text || '', url: entry.url || '' })),
    };
  }

  _answers() {
    const input = this._inputPart();
    const actions = this._actionsPart();
    return this._hasPrimary() && !this._isNoteCard() ? [actions, input] : [input, actions];
  }

  _inputPart() {
    if (!this._card.input || !this._card.input.kind) return null;
    const hasPrimary = this._hasPrimary();
    this._input = new CardInputView({
      input: this._card.input, primary: !hasPrimary, withButton: !(hasPrimary && this._isNoteCard()), now: this._now,
      submit: (value) => this._answer(CardView.INPUT_ACTION, value),
    });
    return this._input.part();
  }

  _hasPrimary() {
    return this._ownActions().some((action) => action.primary);
  }

  _actionsPart() {
    const own = this._ownActions();
    if (!own.length) return null;
    return { key: 'actions', kind: 'actions', actions: own.map((action) => CardView._actionRow(action, this._numberOf(action))) };
  }

  _correctionsPart() {
    const corrections = this._allActions().filter((action) => CardView.CORRECTIONS.includes(action.id));
    if (!corrections.length) return null;
    return { key: 'corrections', kind: 'corrections', actions: corrections.map((action) => ({ key: action.id, id: action.id, label: action.label })) };
  }

  static _actionRow(action, number) {
    return { key: action.id, id: action.id, label: action.label, primary: !!action.primary, number, keycap: number ? '' : 'plain' };
  }

  _numbered() {
    return this._ownActions().filter((action) => !CardView.UNNUMBERED.includes(action.id)).slice(0, 9);
  }

  _numberOf(action) {
    const index = this._numbered().indexOf(action);
    return index < 0 ? '' : String(index + 1);
  }

  _ownActions() {
    return this._allActions().filter((action) => !CardView.CORRECTIONS.includes(action.id));
  }

  _allActions() {
    const actions = this._card.actions || [];
    return [...actions.filter((action) => !CardView.CORRECTIONS.includes(action.id)), ...actions.filter((action) => CardView.CORRECTIONS.includes(action.id))];
  }
}

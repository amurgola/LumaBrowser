export default class CardInputView {
  static DAY_MS = 86400000;
  static SUBMIT_LABELS = { Time: 'Set', Duration: 'Set', Text: 'Save' };
  static FIELD_ID = 'hub-fx-input';

  constructor({ input, submit, primary = false, withButton = true, now = () => new Date() }) {
    this._input = input;
    this._submit = submit;
    this._primary = primary;
    this._withButton = withButton;
    this._now = now;
    this._part = null;
  }

  part() {
    this._part = this._input.kind === 'Choice' ? this._choicePart() : this._fieldPart();
    return this._part;
  }

  focusTarget(root) {
    return this._input.kind === 'Choice' ? null : root.querySelector(`#${CardInputView.FIELD_ID}`);
  }

  typedText() {
    if (this._input.kind !== 'Text' || !this._part) return null;
    return String(this._part.value || '').trim();
  }

  submitInput() {
    this._send();
  }

  inputKey(part, event) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    this._send();
  }

  choose(option) {
    this._submit(option.id);
  }

  _choicePart() {
    const label = this._input.label || '';
    return {
      key: 'input',
      kind: 'Choice',
      label,
      groupLabel: label || 'Choose one',
      options: (this._input.options || []).map((option) => ({ key: option.id, id: option.id, label: option.label, primary: !!option.primary })),
    };
  }

  _fieldPart() {
    const kind = this._input.kind;
    return {
      key: 'input',
      kind: `${kind}${this._withButton ? '' : 'Bare'}`,
      label: this._input.label || '',
      placeholder: this._input.placeholder || '',
      ariaLabel: this._input.label || this._input.placeholder || '',
      value: CardInputView._prefill(kind, this._input.suggested),
      submitLabel: CardInputView.SUBMIT_LABELS[kind] || 'Save',
      submitPrimary: this._primary,
    };
  }

  static _prefill(kind, suggested) {
    if (kind === 'Time') return CardInputView.clockOf(suggested);
    return suggested == null ? '' : String(suggested);
  }

  _send() {
    const raw = String(this._part.value || '').trim();
    if (this._input.kind === 'Time') {
      if (!raw) return;
      this._submit(CardInputView.nextTimeAt(raw, this._now()));
    } else if (this._input.kind === 'Duration') {
      const minutes = Number(raw);
      if (!(minutes > 0)) return;
      this._submit(minutes);
    } else {
      this._submit(raw);
    }
  }

  static clockOf(suggested) {
    const text = String(suggested || '').trim();
    if (/^\d{1,2}:\d{2}$/.test(text)) return text.padStart(5, '0');
    const date = new Date(text);
    if (!text || Number.isNaN(date.getTime())) return '';
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  static nextTimeAt(clock, now) {
    const [hours, minutes] = clock.split(':').map(Number);
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
    if (at.getTime() <= now.getTime()) at.setDate(at.getDate() + 1);
    return at.toISOString();
  }
}

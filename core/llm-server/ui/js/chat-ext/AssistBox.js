import ResonantView from '../resonant/ResonantView.js';
import FieldTemplates from '../forms/FieldTemplates.js';
import AssistField from './AssistField.js';

export default class AssistBox {
  static markup(isArea) {
    return `<div class="cm-xassist-wrap${isArea ? ' cm-xassist-wrap--area' : ''}" res-style="streaming ? 'streaming' : ''">`
      + `<span class="cm-xassist-slot"></span>${FieldTemplates.ASSIST_RAIL}</div>`
      + '<div class="cm-xassist-status" res="status"></div>';
  }

  constructor(input, field, ctx) {
    this._input = input;
    this._field = field;
    this._ctx = ctx;
    this._view = null;
  }

  attach() {
    const host = this._input.ownerDocument.createElement('div');
    host.className = 'cm-xassist-host';
    this._input.replaceWith(host);
    this._view = new ResonantView({
      markup: AssistBox.markup(this._input.tagName === 'TEXTAREA'),
      state: { busy: false, streaming: false, status: '', assistTitle: this._field.assistTitle || 'Create with AI' },
      handlers: { fieldAssist: () => this._assist.click() },
    }).mount(host);
    host.querySelector('.cm-xassist-slot').replaceWith(this._input);
    this._assist = new AssistField(this._field, this._ctx, { state: this._view.state, write: (text) => this._write(text) });
    this._view.onChange('streaming', (streaming) => { this._input.readOnly = streaming === true; });
    return this;
  }

  settled() {
    return this._view.settled();
  }

  _write(text) {
    this._input.value = text;
    this._ctx.model[this._field.key] = text;
  }
}

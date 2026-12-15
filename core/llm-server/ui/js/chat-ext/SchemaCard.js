import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';
import FieldForm from '../forms/FieldForm.js';
import ChatExtStyles from './ChatExtStyles.js';
import SchemaFieldRenderer from './SchemaFieldRenderer.js';

export default class SchemaCard {
  static CARD = '<div class="luma-modal cm-schema" res-style="inline ? \'luma-modal--inline\' : \'cm-schema--modal\'">'
    + '<div class="luma-modal-head"><div class="luma-modal-title" res="title"></div>'
    + '<div class="luma-modal-sub" res="subtitle" res-display="subtitle"></div></div>'
    + '<div class="luma-modal-body"></div>'
    + '<div class="luma-form-err cm-schema-err" res="error"></div>'
    + '<div class="luma-modal-foot">' + UiParts.button({ label: 'Cancel', on: 'cancel' })
    + '<button type="button" class="luma-btn primary" res="submitLabel" res-onclick="res.submit"></button></div></div>';

  static MODAL = `<div class="luma-modal-overlay" res-onclick="res.backdrop">${SchemaCard.CARD}</div>`;

  static _forms = 0;

  static isVisible(field, model) {
    const cond = field && field.showIf;
    if (!cond || !cond.key) return true;
    const value = model[cond.key];
    if (Array.isArray(cond.in)) return cond.in.includes(value);
    if ('equals' in cond) return value === cond.equals;
    return !!value;
  }

  static missingFields(schema, model) {
    return (schema.fields || []).filter(
      (f) => f.required && SchemaCard.isVisible(f, model) && (model[f.key] == null || model[f.key] === ''),
    );
  }

  constructor(schema, opts, close, { inline = false } = {}) {
    this._schema = schema;
    this._api = opts.api || window.llmDiagAPI;
    this._model = opts.initial ? JSON.parse(JSON.stringify(opts.initial)) : {};
    this._close = close;
    this._inline = inline;
    this._view = null;
    this._form = null;
  }

  mount(host) {
    ChatExtStyles.ensure();
    this._view = new ResonantView({
      markup: this._inline ? SchemaCard.CARD : SchemaCard.MODAL,
      state: {
        inline: this._inline,
        title: this._schema.title || 'Setup',
        subtitle: this._schema.subtitle || '',
        submitLabel: this._schema.submitLabel || 'Create',
        error: '',
      },
      handlers: {
        cancel: () => this._finish(null),
        submit: () => this._submit(),
        backdrop: (_item, event) => { if (event.target === event.currentTarget) this._finish(null); },
      },
    }).mount(host);
    this._mountFields(host.querySelector('.luma-modal-body'));
    return this;
  }

  unmount() {
    if (this._view) this._view.unmount();
    this._view = null;
  }

  get form() {
    return this._form;
  }

  settled() {
    return Promise.all([this._view.settled(), this._form.settled()]);
  }

  _mountFields(body) {
    const renderer = new SchemaFieldRenderer({ api: this._api, form: () => this._form });
    const fields = (this._schema.fields || []).map((field) => renderer.formField(field, this._model, this._model, this._model));
    this._form = new FieldForm({
      fields,
      idPrefix: 'cm-schema-' + (SchemaCard._forms += 1),
      handlers: renderer.handlers(),
      onCommit: (_key, _value, row) => { renderer.commit(row); this._refreshVisibility(); },
    }).mount(body);
    this._refreshVisibility();
  }

  _refreshVisibility() {
    for (const field of this._schema.fields || []) {
      if (!field.showIf) continue;
      const row = this._form.rowOf(field.key);
      if (row) row.hidden = !SchemaCard.isVisible(field, this._model);
    }
  }

  _submit() {
    const missing = SchemaCard.missingFields(this._schema, this._model);
    if (!missing.length) { this._finish(this._model); return; }
    this._view.state.error = 'Please fill in: ' + missing.map((f) => f.label || f.key).join(', ');
  }

  _finish(value) {
    this._close(value);
  }
}

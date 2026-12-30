import ResonantView from '../resonant/ResonantView.js';
import FieldTemplates from './FieldTemplates.js';

export default class FieldForm {
  static TYPE_ALIASES = { boolean: 'bool', string: 'text' };
  static CHECKBOX_TYPES = ['bool', 'toggle'];
  static MINUTE_MS = 60000;
  static CUSTOM_INTERVAL = 'custom';

  constructor({ fields, idPrefix, onCommit, handlers, family }) {
    this._fields = Array.isArray(fields) ? fields : [];
    this._idPrefix = idPrefix || 'field';
    this._onCommit = onCommit || (() => {});
    this._handlers = handlers || {};
    this._family = family || 'field';
    this._view = null;
  }

  mount(host) {
    this._view = new ResonantView({
      markup: `<div class="luma-fields" res="fields" res-use="${this._family}" res-use-by="type" res-container></div>`,
      templates: FieldTemplates.TEMPLATES,
      state: { fields: this._fields.map((field) => this._row(field, this._idPrefix)) },
      handlers: { ...this._ownHandlers(), ...this._handlers },
    }).mount(host);
    return this;
  }

  values() {
    const values = {};
    FieldForm._collect(this._rows(), values);
    return values;
  }

  setValues(values) {
    for (const row of this._rows()) {
      if (values && row.key in values) FieldForm._put(row, values[row.key]);
    }
    if (this._view) this._view.flush();
  }

  rowOf(key) {
    return this._rows().find((row) => row.key === String(key)) || null;
  }

  rowByRef(ref) {
    return FieldForm._find(this._rows(), ref);
  }

  itemRow(item, list) {
    return this._itemRow(item, list.inputId);
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _rows() {
    return this._view ? this._view.state.fields : [];
  }

  _ownHandlers() {
    return {
      fieldCommit: (row) => this._onCommit(row.key, FieldForm._valueOf(row), row),
      fieldFold: (row) => { row.collapsed = !row.collapsed; },
      fieldEdited: (row) => { row.outlined = false; },
      fieldPickFile: (row, event) => {
        const picker = event.currentTarget.parentElement.querySelector('input[type="file"]');
        if (picker) picker.click();
      },
    };
  }

  _row(field, idBase) {
    const type = FieldForm.TYPE_ALIASES[field.type] || field.type || 'text';
    const inputId = `${idBase}-${field.key}`.replace(/[^A-Za-z0-9_-]/g, '-');
    const row = {
      key: String(field.key),
      type,
      label: field.label == null ? String(field.key) : String(field.label),
      hint: field.hint || '',
      help: field.help || '',
      placeholder: field.placeholder || '',
      value: '',
      options: FieldForm._options(field.options),
      min: field.min ?? null,
      max: field.max ?? null,
      step: field.step ?? null,
      inputId,
      ref: field.ref || '',
      classes: field.classes || '',
      hidden: field.hidden === true,
    };
    const own = { ...FieldTemplates.FAMILY_PROPS[this._family], ...FieldTemplates.ROW_PROPS[type] };
    for (const [name, fallback] of Object.entries(own)) {
      if (field[name] !== undefined) row[name] = field[name];
      else row[name] = Array.isArray(fallback) ? [] : fallback;
    }
    FieldForm._put(row, field.value);
    if (Array.isArray(field.fields)) row.fields = field.fields.map((sub) => this._row(sub, inputId));
    if (Array.isArray(field.items)) row.items = field.items.map((item) => this._itemRow(item, inputId));
    return row;
  }

  _itemRow(item, idBase) {
    const itemId = `${idBase}-${item.key}`;
    return {
      key: String(item.key),
      ref: item.ref || '',
      title: item.title || '',
      fields: (item.fields || []).map((sub) => this._row(sub, itemId)),
    };
  }

  static _options(options) {
    return (options || []).map((option) => (Array.isArray(option.options)
      ? { label: option.label, options: FieldForm._options(option.options) }
      : FieldForm._option(option)));
  }

  static _option({ value, label, disabled, title }) {
    return { value, label, ...(disabled ? { disabled: true } : {}), ...(title ? { title } : {}) };
  }

  static _put(row, value) {
    if (FieldForm.CHECKBOX_TYPES.includes(row.type)) { row.value = value === true; return; }
    if (row.type === 'interval' && value != null && value !== '') { FieldForm._putInterval(row, value); return; }
    row.value = value == null ? '' : value;
  }

  static _putInterval(row, value) {
    const preset = FieldForm._flatOptions(row.options).find((option) => String(option.value) === String(value));
    if (preset) { row.value = preset.value; return; }
    row.value = FieldForm.CUSTOM_INTERVAL;
    row.minutes = Math.max(1, Math.round(Number(value) / FieldForm.MINUTE_MS)) || row.minutes;
  }

  static _valueOf(row) {
    if (row.type !== 'interval' || row.value === '') return row.value;
    const milliseconds = row.value === FieldForm.CUSTOM_INTERVAL ? Number(row.minutes) * FieldForm.MINUTE_MS : Number(row.value);
    return Number.isFinite(milliseconds) && milliseconds > 0 ? milliseconds : row.value;
  }

  static _flatOptions(options) {
    return options.flatMap((option) => (Array.isArray(option.options) ? option.options : [option]));
  }

  static _find(rows, ref) {
    for (const row of rows) {
      if (row.ref === ref) return row;
      const nested = (row.fields || []).concat(...(row.items || []).map((item) => item.fields));
      const found = nested.length ? FieldForm._find(nested, ref) : null;
      if (found) return found;
    }
    return null;
  }

  static _collect(rows, values) {
    for (const row of rows) {
      if (Array.isArray(row.fields)) FieldForm._collect(row.fields, values);
      else values[row.key] = FieldForm._valueOf(row);
    }
  }
}

import AssistField from './AssistField.js';
import TextInputField from './fields/TextInputField.js';
import SelectField from './fields/SelectField.js';
import ButtonField from './fields/ButtonField.js';
import GroupField from './fields/GroupField.js';
import SectionField from './fields/SectionField.js';
import ImageField from './fields/ImageField.js';
import CharArtField from './fields/CharArtField.js';
import RepeaterField from './fields/RepeaterField.js';

export default class SchemaFieldRenderer {
  static FIELD_CLASSES = [TextInputField, SelectField, ButtonField, GroupField, SectionField, ImageField, CharArtField,
    RepeaterField];

  static ASSIST_TYPES = { text: 'assist', textarea: 'assist-area' };

  static TEXTAREA_ROWS = 2;

  static ACTIONS = ['fieldBrowse', 'fieldRun', 'fieldUpload', 'fieldGenerate', 'fieldAddItem', 'fieldRemoveItem',
    'fieldAssistAdd', 'fieldArtFace', 'fieldArtUpload', 'fieldArtVariations', 'fieldArtRegen', 'fieldArtRemove', 'fieldArtAdd'];

  constructor({ api, form, fieldClasses = SchemaFieldRenderer.FIELD_CLASSES }) {
    this._api = api;
    this._form = form;
    this._byType = new Map();
    for (const FieldClass of fieldClasses) {
      const instance = new FieldClass();
      for (const type of FieldClass.types) this._byType.set(type, instance);
    }
    this._specs = new Map();
    this._nextRef = 0;
  }

  formField(field, model, siblingModel, rootModel) {
    const spec = this._spec(field, model, siblingModel, rootModel || model);
    const kind = this._byType.get(field.type) || null;
    const drawn = {
      key: field.key,
      type: field.type,
      label: SchemaFieldRenderer.label(field, !!field.required),
      help: field.hint || '',
      placeholder: field.placeholder || '',
      value: SchemaFieldRenderer._scalar(model[field.key]),
      min: field.min, max: field.max, step: field.step,
      ref: spec.ref,
      classes: field.half ? 'cm-x-half' : '',
      ...(field.type === 'textarea' ? { rows: field.rows || SchemaFieldRenderer.TEXTAREA_ROWS } : {}),
      ...(kind ? kind.field(spec) : {}),
    };
    return this._withAssist(drawn, field);
  }

  static label(field, required) {
    return (field.label || field.key) + (required ? ' *' : '');
  }

  handlers() {
    const handlers = { fieldAssist: (row) => this._assist(row) };
    for (const name of SchemaFieldRenderer.ACTIONS) handlers[name] = (row, event) => this._act(name, row, event);
    return handlers;
  }

  commit(row) {
    const spec = this._specs.get(row.ref);
    if (spec) spec.model[spec.field.key] = row.value;
  }

  _spec(field, model, siblingModel, rootModel) {
    const ref = 'f' + (this._nextRef += 1);
    const spec = {
      field, model, siblingModel, rootModel, api: this._api, ref, renderer: this, kind: this._byType.get(field.type) || null,
      form: () => this._form(),
      row: () => this._form().rowByRef(ref),
      write: (value) => {
        const row = spec.row();
        if (row) row.value = value;
        model[field.key] = value;
      },
    };
    this._specs.set(ref, spec);
    return spec;
  }

  _withAssist(drawn, field) {
    const assistType = SchemaFieldRenderer.ASSIST_TYPES[field.type];
    if (!assistType || typeof field.assist !== 'function') return drawn;
    return { ...drawn, type: assistType, assistTitle: field.assistTitle || 'Create with AI' };
  }

  static _scalar(value) {
    return value !== null && typeof value === 'object' ? '' : value;
  }

  _act(name, row, event) {
    const spec = this._specs.get(row.ref);
    if (spec && spec.kind && typeof spec.kind[name] === 'function') return spec.kind[name](row, spec, event);
    return undefined;
  }

  _assist(row) {
    const spec = this._specs.get(row.ref);
    if (!spec) return undefined;
    if (!spec.assist) {
      const ctx = { api: spec.api, model: spec.model, rootModel: spec.rootModel, siblingModel: spec.siblingModel };
      spec.assist = new AssistField(spec.field, ctx, { state: row, write: spec.write });
    }
    return spec.assist.click();
  }
}

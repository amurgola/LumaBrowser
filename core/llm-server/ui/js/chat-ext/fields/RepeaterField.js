import SchemaField from './SchemaField.js';

export default class RepeaterField extends SchemaField {
  constructor() {
    super();
    this._itemKeys = new WeakMap();
    this._nextKey = 0;
  }

  static get types() {
    return ['repeater'];
  }

  field(spec) {
    const { field, model } = spec;
    model[field.key] = Array.isArray(model[field.key]) ? model[field.key] : [];
    const noun = field.itemLabel || 'item';
    return {
      items: model[field.key].map((item, index) => this._item(spec, item, index)),
      addLabel: 'Add ' + noun,
      canAssistAdd: typeof field.assistAdd === 'function',
      assistAddLabel: field.assistAddLabel || ('Add ' + noun + ' with AI'),
      assistTitle: field.assistTitle || '',
    };
  }

  fieldAddItem(row, spec) {
    this._append(row, spec, {});
  }

  fieldRemoveItem(itemRow, spec) {
    const list = spec.row();
    const index = list.items.findIndex((item) => item.key === itemRow.key);
    if (index < 0) return;
    spec.model[spec.field.key].splice(index, 1);
    list.items.splice(index, 1);
    list.items.forEach((item, position) => { item.title = RepeaterField._title(spec.field, position); });
  }

  async fieldAssistAdd(row, spec) {
    const { field, model, api, rootModel } = spec;
    if (row.busy) return;
    row.busy = true;
    row.status = '';
    try {
      const item = await field.assistAdd({
        api, items: model[field.key], rootModel,
        setStatus: (message) => { row.status = message == null ? '' : String(message); },
      });
      if (item && typeof item === 'object') {
        this._append(row, spec, item);
        row.status = '';
      }
    } catch (e) {
      row.status = (e && e.message) || 'failed';
    } finally {
      row.busy = false;
    }
  }

  _append(row, spec, item) {
    const items = spec.model[spec.field.key];
    items.push(item);
    row.items.push(spec.form().itemRow(this._item(spec, item, items.length - 1), row));
  }

  _item({ field, rootModel, renderer, ref }, item, index) {
    return {
      key: this._keyOf(item),
      ref,
      title: RepeaterField._title(field, index),
      fields: (field.fields || []).map((sub) => renderer.formField(sub, item, item, rootModel)),
    };
  }

  _keyOf(item) {
    if (!this._itemKeys.has(item)) this._itemKeys.set(item, 'item' + (this._nextKey += 1));
    return this._itemKeys.get(item);
  }

  static _title(field, index) {
    return (field.itemLabel || 'Item') + ' ' + (index + 1);
  }
}

import SchemaField from './SchemaField.js';

export default class GroupField extends SchemaField {
  static get types() {
    return ['group'];
  }

  field({ field, model, rootModel, renderer }) {
    model[field.key] = model[field.key] || {};
    const nested = model[field.key];
    return { fields: (field.fields || []).map((sub) => renderer.formField(sub, nested, nested, rootModel)) };
  }
}

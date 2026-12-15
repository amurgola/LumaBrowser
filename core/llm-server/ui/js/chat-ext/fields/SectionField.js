import SchemaField from './SchemaField.js';

export default class SectionField extends SchemaField {
  static get types() {
    return ['section'];
  }

  field({ field, model, rootModel, renderer }) {
    return {
      collapsed: field.collapsed === true,
      fields: (field.fields || []).map((sub) => renderer.formField(sub, model, model, rootModel)),
    };
  }
}

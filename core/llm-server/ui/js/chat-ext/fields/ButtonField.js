import SchemaField from './SchemaField.js';

export default class ButtonField extends SchemaField {
  static get types() {
    return ['button'];
  }

  field({ field }) {
    return { label: field.label || 'Run' };
  }

  async fieldRun(row, { field, model, api, rootModel }) {
    if (typeof field.onClick !== 'function') return;
    const setStatus = (message) => { row.status = message == null ? '' : String(message); };
    row.busy = true;
    try {
      await field.onClick({ api, model, rootModel, setStatus });
    } catch (e) {
      setStatus((e && e.message) || 'failed');
    } finally {
      row.busy = false;
    }
  }
}

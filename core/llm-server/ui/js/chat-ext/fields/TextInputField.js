import SchemaField from './SchemaField.js';

export default class TextInputField extends SchemaField {
  static get types() {
    return ['text'];
  }

  field({ field }) {
    return field.browse === 'directory' ? { type: 'folder' } : {};
  }

  async fieldBrowse(row, { field, api, write }) {
    const picker = (api && api.pickDirectory) || (window.llmDiagAPI && window.llmDiagAPI.pickDirectory);
    if (!picker) return;
    try {
      const result = await picker({ title: field.label || 'Choose a folder' });
      if (result && result.success && !result.canceled && result.dir) write(result.dir);
    } catch (_) {}
  }
}

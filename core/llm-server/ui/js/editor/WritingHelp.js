import TextEditor from './TextEditor.js';
import EditorClient from './EditorClient.js';
import ResonantRuntime from '../resonant/ResonantRuntime.js';

export default class WritingHelp {
  static LABEL_ATTRIBUTE = 'data-writing-help';
  static PROMPT_ATTRIBUTE = 'data-writing-prompt';
  static FEATURES = ['suggestion', 'selection'];
  static TOOLS = ['suggestion', 'rewrite'];
  static _shared = null;

  static shared() {
    if (!WritingHelp._shared) WritingHelp._shared = new WritingHelp();
    return WritingHelp._shared;
  }

  constructor({ client = null } = {}) {
    this._client = client;
    this._editors = new Map();
  }

  async attach(field, about = {}) {
    this._dropGoneFields();
    if (!field || this._editors.has(field) || !ResonantRuntime.isLoaded()) return this.editorOf(field);
    if (!(await this._serviceAnswers()) || !field.isConnected || this._editors.has(field)) return this.editorOf(field);
    try {
      this._editors.set(field, TextEditor.enhance(field, this._options(about)));
    } catch (_) {}
    return this.editorOf(field);
  }

  editorOf(field) {
    return this._editors.get(field) || null;
  }

  detachAll() {
    for (const [field, editor] of this._editors) {
      editor.destroy();
      this._editors.delete(field);
    }
  }

  watch(root) {
    const onFocus = (event) => {
      const field = WritingHelp._markedField(event.target);
      if (field) this.attach(field, WritingHelp._aboutFrom(field));
    };
    root.addEventListener('focusin', onFocus);
    return () => root.removeEventListener('focusin', onFocus);
  }

  static _markedField(target) {
    const isField = target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT');
    return isField && target.hasAttribute(WritingHelp.LABEL_ATTRIBUTE) ? target : null;
  }

  static _aboutFrom(field) {
    return { label: field.getAttribute(WritingHelp.LABEL_ATTRIBUTE) || '', prompt: field.getAttribute(WritingHelp.PROMPT_ATTRIBUTE) || '' };
  }

  _dropGoneFields() {
    for (const [field, editor] of this._editors) {
      if (field.isConnected) continue;
      editor.destroy();
      this._editors.delete(field);
    }
  }

  _options(about) {
    const label = String(about.label || '').trim() || 'Text box';
    return {
      client: this._editorClient(),
      features: [...WritingHelp.FEATURES, ...(about.features || [])],
      onStatus: about.onStatus,
      context: {
        contextType: 'text',
        initiator: about.initiator || { kind: 'field', id: '', label },
        prompt: String(about.prompt || ''),
        tools: [...WritingHelp.TOOLS],
      },
    };
  }

  async _serviceAnswers() {
    try {
      return !!(await this._editorClient().capabilities());
    } catch (_) {
      return false;
    }
  }

  _editorClient() {
    if (!this._client) this._client = EditorClient.shared();
    return this._client;
  }
}

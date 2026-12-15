import TextEditor from '../../editor/TextEditor.js';
import EditorClient from '../../editor/EditorClient.js';
import ResonantRuntime from '../../resonant/ResonantRuntime.js';
import ComposerEditorFeature from './ComposerEditorFeature.js';

export default class ComposerEditor {
  static FEATURES = ['suggestion', 'selection'];
  static TOOLS = ['suggestion', 'rewrite'];
  static INITIATOR = 'Chat composer';
  static PROMPT = 'The text is a message the writer is typing to an AI assistant in a chat. Continue it as the '
    + 'writer would: their own question, request or reply. Never answer the message and never write the '
    + 'assistant\'s side.';

  constructor(ctx, { client = null } = {}) {
    this._ctx = ctx;
    this._client = client;
    this._editors = new Map();
  }

  async attach(textarea) {
    this._dropGoneBoxes();
    if (!textarea || this._editors.has(textarea) || !ResonantRuntime.isLoaded()) return;
    if (!(await this._serviceAnswers()) || !textarea.isConnected || this._editors.has(textarea)) return;
    try {
      this._editors.set(textarea, TextEditor.enhance(textarea, this._options()));
    } catch (_) {}
  }

  editorOf(textarea) {
    return this._editors.get(textarea) || null;
  }

  detachAll() {
    for (const [textarea, editor] of this._editors) {
      editor.destroy();
      this._editors.delete(textarea);
    }
  }

  _dropGoneBoxes() {
    for (const [textarea, editor] of this._editors) {
      if (textarea.isConnected) continue;
      editor.destroy();
      this._editors.delete(textarea);
    }
  }

  _options() {
    return {
      client: this._editorClient(),
      features: [...ComposerEditor.FEATURES, new ComposerEditorFeature(this._ctx)],
      context: {
        contextType: 'text',
        initiator: { kind: 'chat', id: String(this._ctx.state.activeId || ''), label: ComposerEditor.INITIATOR },
        prompt: ComposerEditor.PROMPT,
        tools: [...ComposerEditor.TOOLS],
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

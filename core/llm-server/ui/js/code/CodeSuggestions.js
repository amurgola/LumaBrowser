const INITIATOR = { kind: 'code', id: 'code-surface', label: 'Code editor' };

export default class CodeSuggestions {
  constructor(activePath, chatKeepsCacheOn = () => false, loadEditor = CodeSuggestions._loadEditor) {
    this._activePath = activePath;
    this._chatKeepsCacheOn = chatKeepsCacheOn;
    this._loadEditor = loadEditor;
    this.editor = null;
  }

  async mount(monaco, codeEditor) {
    try {
      const modules = await this._loadEditor();
      this.editor = this._overlay(modules, monaco, codeEditor);
      codeEditor.onDidChangeModel(() => this.editor.updateContext(this._fileContext(codeEditor.getModel())));
    } catch (error) {
      console.warn('[code] The editor suggestions could not start:', error && error.message);
    }
    return this.editor;
  }

  _fileContext(model) {
    if (!model) return { path: '', language: '' };
    return { path: this._activePath() || '', language: model.getLanguageId() };
  }

  _overlay({ TextEditor, MonacoSurface, EditorClient, CursorHold }, monaco, codeEditor) {
    return TextEditor.overlay(codeEditor.getContainerDomNode(), {
      surface: (editor) => new MonacoSurface(monaco, codeEditor, editor.host),
      features: ['suggestion', new CursorHold((editor) => this._sharesChatModel(editor))],
      client: EditorClient.shared(),
      context: { contextType: 'code', initiator: INITIATOR, tools: ['suggestion'], ...this._fileContext(codeEditor.getModel()) },
    });
  }

  _sharesChatModel(editor) {
    const allowed = editor.capabilities();
    return !!(allowed && allowed.model && this._chatKeepsCacheOn(allowed.model));
  }

  static async _loadEditor() {
    const [textEditor, monacoSurface, editorClient, cursorHold] = await Promise.all([
      import('../editor/TextEditor.js'),
      import('../editor/surface/MonacoSurface.js'),
      import('../editor/EditorClient.js'),
      import('../editor/CursorHold.js'),
    ]);
    return { TextEditor: textEditor.default, MonacoSurface: monacoSurface.default, EditorClient: editorClient.default, CursorHold: cursorHold.default };
  }
}

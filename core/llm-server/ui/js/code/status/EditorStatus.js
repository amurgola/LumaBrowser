import ProblemList from '../panel/ProblemList.js';

export default class EditorStatus {
  constructor(layout, openFiles, onProblems = () => {}) {
    this._layout = layout;
    this._openFiles = openFiles;
    this._onProblems = onProblems;
    this._monaco = null;
    this._editor = null;
    this._problems = [];
  }

  get problems() {
    return this._problems;
  }

  set onProblems(listener) {
    this._onProblems = listener;
  }

  attach(monaco, editor) {
    this._monaco = monaco;
    this._editor = editor;
    editor.onDidChangeCursorPosition(() => this._showCaret());
    editor.onDidChangeModel(() => this.refresh());
    monaco.editor.onDidChangeMarkers(() => this._showProblems());
    this.refresh();
  }

  refresh() {
    if (!this._editor) return;
    this._showCaret();
    this._showLanguage();
    this._showProblems();
  }

  _showCaret() {
    const position = this._editor.getModel() ? this._editor.getPosition() : null;
    this._layout.set({ cursorText: position ? `Ln ${position.lineNumber}, Col ${position.column}` : '' });
  }

  _showLanguage() {
    const model = this._editor.getModel();
    this._layout.set({ languageText: model ? this._languageName(model.getLanguageId()) : '' });
  }

  _languageName(id) {
    const known = this._monaco.languages.getLanguages().find((language) => language.id === id);
    return (known && known.aliases && known.aliases[0]) || id;
  }

  _showProblems() {
    this._problems = ProblemList.collect(this._monaco, this._openFiles);
    const { errors, warnings } = ProblemList.counts(this._problems);
    this._layout.set({ errorCount: String(errors), warningCount: String(warnings) });
    this._onProblems(this._problems);
  }
}

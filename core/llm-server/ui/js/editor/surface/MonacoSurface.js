import TextSurface from './TextSurface.js';
import FieldOverlay from './FieldOverlay.js';
import MonacoGhost from './MonacoGhost.js';

const EDIT_SOURCE = 'luma.text-editor';
const NO_POINT = { left: 0, top: 0, height: 0 };

export default class MonacoSurface extends TextSurface {
  constructor(monaco, codeEditor, host) {
    super();
    this._monaco = monaco;
    this._codeEditor = codeEditor;
    this._host = host;
    this._disposables = [];
    this._composing = false;
    this._quiet = false;
  }

  mount(handlers) {
    this._overlay = new FieldOverlay(this._host, this._codeEditor.getContainerDomNode());
    this._overlay.start();
    this._ghost = new MonacoGhost(this._monaco, this._codeEditor);
    this._marks = this._codeEditor.createDecorationsCollection();
    this._report(handlers);
    return this;
  }

  destroy() {
    for (const disposable of this._disposables) disposable.dispose();
    this._disposables = [];
    this._ghost.hide();
    this._marks.clear();
    this._overlay.stop();
  }

  get text() {
    const model = this._codeEditor.getModel();
    return model ? model.getValue() : '';
  }

  setText(text) {
    const model = this._codeEditor.getModel();
    if (!model) return;
    this._quiet = true;
    try {
      model.pushEditOperations([], [{ range: model.getFullModelRange(), text }], () => null);
    } finally {
      this._quiet = false;
    }
  }

  get selection() {
    const model = this._codeEditor.getModel();
    const selection = this._codeEditor.getSelection();
    if (!model || !selection) return { start: 0, end: 0 };
    return {
      start: model.getOffsetAt({ lineNumber: selection.startLineNumber, column: selection.startColumn }),
      end: model.getOffsetAt({ lineNumber: selection.endLineNumber, column: selection.endColumn }),
    };
  }

  select(start, end) {
    const model = this._codeEditor.getModel();
    if (model) this._codeEditor.setSelection(MonacoSurface._range(model, start, end));
  }

  focus() {
    this._codeEditor.focus();
  }

  hasFocus() {
    return this._codeEditor.hasTextFocus();
  }

  isComposing() {
    return this._composing;
  }

  replace(start, end, text) {
    const model = this._codeEditor.getModel();
    if (!model) return;
    const { Selection } = this._monaco;
    this._codeEditor.pushUndoStop();
    this._codeEditor.executeEdits(EDIT_SOURCE, [{ range: MonacoSurface._range(model, start, end), text, forceMoveMarkers: true }], (inverse) => {
      const { endLineNumber, endColumn } = inverse[0].range;
      return [new Selection(endLineNumber, endColumn, endLineNumber, endColumn)];
    });
    this._codeEditor.pushUndoStop();
  }

  setReadOnly(locked) {
    this._codeEditor.updateOptions({ readOnly: !!locked });
  }

  pointAt(index) {
    const model = this._codeEditor.getModel();
    if (!model) return NO_POINT;
    this._overlay.sync();
    const point = this._codeEditor.getScrolledVisiblePosition(model.getPositionAt(index));
    return point ? { left: point.left, top: point.top, height: point.height } : NO_POINT;
  }

  showGhost(index, suggestion) {
    return this._ghost.show(index, suggestion);
  }

  hideGhost() {
    this._ghost.hide();
  }

  isGhostShown() {
    return this._ghost.isShown();
  }

  ghostAt(index) {
    return this._ghost.suggestionAt(index);
  }

  setMarks(marks) {
    const model = this._codeEditor.getModel();
    if (!model) return;
    this._marks.set((marks || []).map((mark) => ({
      range: MonacoSurface._range(model, mark.start, mark.end),
      options: { description: 'luma-mark', inlineClassName: mark.className },
    })));
  }

  _report(handlers) {
    const codeEditor = this._codeEditor;
    this._listen(codeEditor.onDidChangeModelContent((event) => { if (!this._quiet) handlers.change({ inputType: MonacoSurface._inputType(event) }); }));
    this._listen(codeEditor.onKeyDown((event) => this._onKey(event, handlers)));
    this._listen(codeEditor.onDidChangeCursorSelection((event) => handlers.selection(event.source === 'mouse' ? 'pointer' : 'keyboard')));
    this._listen(codeEditor.onDidScrollChange(() => handlers.scroll()));
    this._listen(codeEditor.onDidBlurEditorText(() => handlers.blur()));
    this._listen(codeEditor.onMouseDown(() => handlers.press()));
    this._listen(codeEditor.onDidCompositionStart(() => { this._composing = true; }));
    this._listen(codeEditor.onDidCompositionEnd(() => { this._composing = false; }));
    this._listen(codeEditor.onDidChangeModel(() => this._followModel(handlers)));
  }

  _onKey(event, handlers) {
    const browserEvent = event.browserEvent;
    if (this._composing || browserEvent.isComposing) return;
    const preventedBefore = browserEvent.defaultPrevented;
    handlers.key(browserEvent);
    if (preventedBefore || !browserEvent.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
  }

  _followModel(handlers) {
    this._ghost.hide();
    this._marks.clear();
    handlers.change({ source: 'replace' });
  }

  _listen(disposable) {
    this._disposables.push(disposable);
  }

  static _inputType(event) {
    if (event.isUndoing) return 'historyUndo';
    if (event.isRedoing) return 'historyRedo';
    return '';
  }

  static _range(model, start, end) {
    const from = model.getPositionAt(start);
    const to = model.getPositionAt(end);
    return { startLineNumber: from.lineNumber, startColumn: from.column, endLineNumber: to.lineNumber, endColumn: to.column };
  }
}

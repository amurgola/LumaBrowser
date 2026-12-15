const GHOST_CLASS = 'pe-code-ghost';
const LINES_CLASS = 'pe-code-ghost-lines';

export default class MonacoGhost {
  constructor(monaco, codeEditor) {
    this._monaco = monaco;
    this._codeEditor = codeEditor;
    this._decorations = codeEditor.createDecorationsCollection();
    this._zoneId = null;
    this._shownAt = -1;
    this._suggestion = '';
  }

  show(index, suggestion) {
    this.hide();
    const model = this._codeEditor.getModel();
    if (!model || !suggestion) return false;
    const position = model.getPositionAt(index);
    const lines = MonacoGhost._displayLines(suggestion, model.getOptions().tabSize);
    this._injectFirstLine(position, lines[0]);
    this._openZone(position.lineNumber, lines.slice(1));
    this._shownAt = index;
    this._suggestion = suggestion;
    return true;
  }

  hide() {
    this._decorations.clear();
    this._closeZone();
    this._shownAt = -1;
    this._suggestion = '';
  }

  isShown() {
    return this._shownAt >= 0;
  }

  suggestionAt(index) {
    return this.isShown() && index === this._shownAt ? this._suggestion : '';
  }

  _injectFirstLine(position, text) {
    if (!text) return;
    const { lineNumber, column } = position;
    this._decorations.set([{
      range: { startLineNumber: lineNumber, startColumn: column, endLineNumber: lineNumber, endColumn: column },
      options: {
        description: 'luma-suggestion',
        showIfCollapsed: true,
        after: { content: text, inlineClassName: GHOST_CLASS, cursorStops: this._monaco.editor.InjectedTextCursorStops.None },
      },
    }]);
  }

  _openZone(afterLineNumber, lines) {
    if (!lines.length) return;
    const domNode = this._zoneNode(lines);
    this._codeEditor.changeViewZones((accessor) => {
      this._zoneId = accessor.addZone({ afterLineNumber, heightInLines: lines.length, domNode, suppressMouseDown: true });
    });
  }

  _closeZone() {
    if (this._zoneId == null) return;
    const zoneId = this._zoneId;
    this._zoneId = null;
    this._codeEditor.changeViewZones((accessor) => accessor.removeZone(zoneId));
  }

  _zoneNode(lines) {
    const node = this._codeEditor.getContainerDomNode().ownerDocument.createElement('div');
    node.className = `${GHOST_CLASS} ${LINES_CLASS}`;
    const font = this._codeEditor.getOption(this._monaco.editor.EditorOption.fontInfo);
    Object.assign(node.style, {
      fontFamily: font.fontFamily,
      fontSize: `${font.fontSize}px`,
      fontWeight: String(font.fontWeight),
      lineHeight: `${font.lineHeight}px`,
      letterSpacing: `${font.letterSpacing}px`,
    });
    node.textContent = lines.join('\n');
    return node;
  }

  static _displayLines(suggestion, tabSize) {
    return suggestion.replace(/\t/g, ' '.repeat(tabSize || 4)).split(/\r?\n/);
  }
}

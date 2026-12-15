import EditorFeature from '../EditorFeature.js';
import CaretLines from './CaretLines.js';

export default class BlockFlow extends EditorFeature {
  static ID = 'blocks.flow';

  constructor(document) {
    super();
    this._document = document;
  }

  attach(editor) {
    super.attach(editor);
    const field = editor.surface.element;
    if (field && field.tagName === 'TEXTAREA') field.rows = 1;
    this.fit();
  }

  onChange(text) {
    this._document.changed(text);
    this.fit();
  }

  onInput() {
    this._document.edited();
  }

  onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
    const surface = this.editor.surface;
    const { start, end } = surface.selection;
    if (start !== end || surface.isComposing()) return false;
    const handled = this._handle(event.key, surface, start);
    if (handled) event.preventDefault();
    return handled;
  }

  fit() {
    const field = this.editor.surface.element;
    if (!field || field.tagName !== 'TEXTAREA') return;
    const host = this.editor.host;
    host.style.minHeight = `${host.offsetHeight}px`;
    field.style.height = 'auto';
    field.style.height = `${field.scrollHeight}px`;
    host.style.minHeight = '';
  }

  _handle(key, surface, caret) {
    const length = surface.text.length;
    if (key === 'ArrowUp' && CaretLines.onFirstLine(surface, caret)) {
      const column = CaretLines.column(surface, caret);
      return this._document.move(-1, (target) => CaretLines.onLastLineAt(target, column));
    }
    if (key === 'ArrowDown' && CaretLines.onLastLine(surface, caret)) {
      const column = CaretLines.column(surface, caret);
      return this._document.move(1, (target) => CaretLines.onFirstLineAt(target, column));
    }
    if (key === 'ArrowLeft' && caret === 0) return this._document.move(-1, (target) => target.text.length);
    if (key === 'ArrowRight' && caret === length) return this._document.move(1, () => 0);
    if (key === 'Backspace' && caret === 0) return this._document.joinBack();
    if (key === 'Escape') { this._document.leave(); return true; }
    return false;
  }
}

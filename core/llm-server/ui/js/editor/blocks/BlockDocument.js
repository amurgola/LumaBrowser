import TextEditor from '../TextEditor.js';
import BlockList from './BlockList.js';
import BlockFlow from './BlockFlow.js';
import BlockRenderer from './BlockRenderer.js';
import BlockSplitter from './BlockSplitter.js';
import RenderedCaret from './RenderedCaret.js';

export default class BlockDocument {
  constructor(host, options = {}) {
    this.host = host;
    this._options = options;
    this._list = new BlockList(options.text || '');
    this._elements = new Map();
    this._editing = null;
    this._lastText = this._list.text;
    this._listeners = [];
    this._leaveTimer = null;
  }

  mount() {
    this.host.classList.add('bd-document');
    this._tail = this.host.ownerDocument.createElement('div');
    this._tail.className = 'bd-tail';
    this._renderAll();
    this._listen(this.host, 'mousedown', (event) => this._onPress(event));
    this._listen(this.host, 'focusout', () => this._leaveSoonIfFocusLeft());
    this._listen(this.host.ownerDocument.defaultView, 'resize', () => this._fit());
    return this;
  }

  destroy() {
    clearTimeout(this._leaveTimer);
    this._dropEditor();
    for (const [target, type, listener] of this._listeners) target.removeEventListener(type, listener);
    this._listeners = [];
    this.host.classList.remove('bd-document');
    this.host.replaceChildren();
  }

  get text() {
    return this._editing ? this._editing.before + this._editing.editor.text + this._editing.after : this._list.text;
  }

  set text(value) {
    this._dropEditor();
    this._list = new BlockList(String(value == null ? '' : value));
    this._lastText = this._list.text;
    this._renderAll();
  }

  get editor() {
    return this._editing ? this._editing.editor : null;
  }

  focus() {
    if (this._editing) { this._editing.editor.focus(); return; }
    this._open(this._list.blocks[0].id, () => 0);
  }

  leave() {
    if (!this._editing) return;
    const { id } = this._editing;
    this._list.setText(id, this._dropEditor());
    const kept = this._list.settle(id);
    this._swap(id, kept);
    this._report();
  }

  _flowCalls() {
    return {
      move: (step, place) => this._move(step, place),
      joinBack: () => this._joinBack(),
      leave: () => this.leave(),
      edited: () => this._breakSoon(),
      changed: (text) => this._changed(text),
    };
  }

  _renderAll() {
    this._elements.clear();
    const elements = this._list.blocks.map((block) => this._render(block));
    this.host.replaceChildren(...elements, this._tail);
  }

  _render(block) {
    const element = this._elements.get(block.id) || this.host.ownerDocument.createElement('div');
    element.className = 'bd-block';
    element.dataset.blockId = String(block.id);
    element.dataset.kind = block.kind;
    element.innerHTML = BlockRenderer.html(block, this._options.decorate);
    const blank = BlockSplitter.isBlank(block.text);
    element.classList.toggle('is-blank', blank);
    if (blank && this._list.length === 1 && this._options.placeholder) element.dataset.placeholder = this._options.placeholder;
    else delete element.dataset.placeholder;
    this._elements.set(block.id, element);
    return element;
  }

  _swap(id, ids) {
    const old = this._elements.get(id);
    this._elements.delete(id);
    const fresh = ids.map((keptId) => this._render(this._list.byId(keptId)));
    old.replaceWith(...fresh);
  }

  _onPress(event) {
    if (event.button !== 0) return;
    const target = event.target;
    if (this._editing && this._editing.element.contains(target)) return;
    if (target.closest('a')) { event.preventDefault(); return; }
    const element = target.closest('.bd-block');
    if (element) {
      event.preventDefault();
      const id = Number(element.dataset.blockId);
      const shown = RenderedCaret.textBefore(element, event.clientX, event.clientY);
      this._open(id, (surface) => (shown == null ? surface.text.length : RenderedCaret.rawIndex(surface.text, shown)));
    } else if (target === this._tail || target === this.host) {
      event.preventDefault();
      this._openNewAtEnd();
    }
  }

  _openNewAtEnd() {
    this.leave();
    const id = this._list.appendEmpty();
    if (!this._elements.has(id)) this._tail.before(this._render(this._list.byId(id)));
    this._open(id, (surface) => surface.text.length);
  }

  _open(id, place) {
    this.leave();
    const block = this._list.byId(id);
    if (!block) return;
    const element = this._elements.get(id);
    const editorHost = this.host.ownerDocument.createElement('div');
    element.replaceChildren(editorHost);
    element.classList.add('is-editing');
    const before = this._list.textBefore(id);
    this._editing = { id, element, before, after: this._list.textAfter(id), editor: null };
    this._editing.editor = new TextEditor(editorHost, this._editorOptions(block, before)).mount();
    this._placeCaret(place);
  }

  _editorOptions(block, textBefore) {
    const index = this._list.indexOf(block.id);
    const owned = this._options.features ? this._options.features({ index, textBefore }) : [];
    const onlyBlock = this._list.length === 1;
    return {
      ...this._options.editor,
      text: block.text,
      placeholder: onlyBlock ? this._options.placeholder : '',
      features: [...owned, new BlockFlow(this._flowCalls())],
    };
  }

  _placeCaret(place) {
    const { editor } = this._editing;
    const caret = Math.max(0, Math.min(place(editor.surface), editor.text.length));
    editor.focus();
    editor.surface.select(caret, caret);
  }

  _dropEditor() {
    if (!this._editing) return '';
    const { editor, element } = this._editing;
    const text = editor.text;
    this._editing = null;
    editor.destroy();
    element.classList.remove('is-editing');
    return text;
  }

  _move(step, place) {
    const index = this._list.indexOf(this._editing.id) + step;
    if (index < 0 || index >= this._list.length) return false;
    this._open(this._list.blocks[index].id, place);
    return true;
  }

  _joinBack() {
    const { id } = this._editing;
    if (this._list.indexOf(id) < 1) return false;
    this._list.setText(id, this._dropEditor());
    const joined = this._list.joinWithPrevious(id);
    this._elements.get(id).remove();
    this._elements.delete(id);
    this._render(this._list.byId(joined.id));
    this._open(joined.id, () => joined.caret);
    this._report();
    return true;
  }

  _breakSoon() {
    const editing = this._editing;
    queueMicrotask(() => { if (this._editing === editing) this._breakIfBlankLine(); });
  }

  _breakIfBlankLine() {
    const { id, editor } = this._editing;
    this._list.setText(id, editor.text);
    const landing = this._list.breakAt(id, editor.surface.selection.start);
    if (!landing) return;
    this._dropEditor();
    this._swap(id, this._cutFrom(id));
    this._open(landing.id, () => landing.caret);
  }

  _cutFrom(id) {
    const ids = [id];
    for (let index = this._list.indexOf(id) + 1; index < this._list.length; index += 1) {
      const next = this._list.blocks[index].id;
      if (this._elements.has(next)) break;
      ids.push(next);
    }
    return ids;
  }

  _changed(text) {
    if (!this._editing) return;
    this._list.setText(this._editing.id, text);
    this._report();
  }

  _report() {
    const text = this.text;
    if (text === this._lastText) return;
    this._lastText = text;
    if (this._options.onChange) this._options.onChange(text);
  }

  _leaveSoonIfFocusLeft() {
    clearTimeout(this._leaveTimer);
    this._leaveTimer = setTimeout(() => {
      const active = this.host.ownerDocument.activeElement;
      if (this._editing && !this.host.contains(active)) this.leave();
    }, 0);
  }

  _fit() {
    const flow = this._editing && this._editing.editor.feature(BlockFlow.ID);
    if (flow) flow.fit();
  }

  _listen(target, type, listener) {
    target.addEventListener(type, listener);
    this._listeners.push([target, type, listener]);
  }
}

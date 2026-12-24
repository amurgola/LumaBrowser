import TextSurface from './TextSurface.js';
import FieldGeometry from './FieldGeometry.js';
import GhostLayer from './GhostLayer.js';
import MarkLayer from './MarkLayer.js';
import FieldOverlay from './FieldOverlay.js';
import FieldValueWatch from './FieldValueWatch.js';

const PREVIEW = '<div class="pe-preview" aria-label="Earlier version" hidden></div>';
const SELECTION_EVENTS = { mouseup: 'pointer', keyup: 'keyboard', select: 'keyboard' };

export default class FieldSurface extends TextSurface {
  constructor(host, resonant, options = {}) {
    super();
    this._host = host;
    this._resonant = resonant;
    this._options = options;
    this._listeners = [];
    this._composing = false;
    this._overlay = null;
    this._valueWatch = null;
  }

  mount(handlers) {
    this._buildDom();
    this._ghost = new GhostLayer(this._resonant, this._host.querySelector('.pe-mirror'), this._input);
    this._marks = new MarkLayer(this._host.querySelector('.pe-marks'), this._input);
    this._preview = this._host.querySelector('.pe-preview');
    this._report(handlers);
    return this;
  }

  destroy() {
    for (const [type, listener] of this._listeners) this._input.removeEventListener(type, listener);
    this._listeners = [];
    if (this._overlay) this._overlay.stop();
    if (this._valueWatch) this._valueWatch.stop();
  }

  get element() {
    return this._input;
  }

  get text() {
    return this._input.value;
  }

  setText(text) {
    if (this._valueWatch) this._valueWatch.quietly(() => { this._input.value = text; });
    else this._input.value = text;
  }

  get selection() {
    return { start: this._input.selectionStart, end: this._input.selectionEnd };
  }

  select(start, end) {
    this._input.setSelectionRange(start, end);
  }

  focus() {
    this._input.focus();
  }

  hasFocus() {
    return this._host.ownerDocument.activeElement === this._input;
  }

  isComposing() {
    return this._composing;
  }

  replace(start, end, text) {
    this._input.focus();
    this._input.setSelectionRange(start, end);
    const doc = this._host.ownerDocument;
    const inserted = typeof doc.execCommand === 'function' && doc.execCommand('insertText', false, text);
    if (inserted) return;
    this._input.setRangeText(text, start, end, 'end');
    this._input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  setReadOnly(locked) {
    this._input.readOnly = !!locked;
  }

  setPlaceholder(text) {
    this._input.placeholder = text || '';
  }

  pointAt(index) {
    this._follow();
    const point = FieldGeometry.pointAt(this._input, index);
    if (this._overlay) return point;
    return { left: this._input.offsetLeft + point.left, top: this._input.offsetTop + point.top, height: point.height };
  }

  showGhost(index, suggestion) {
    this._follow();
    return this._ghost.show(this._input.value, index, suggestion);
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

  contentHeight() {
    if (!this._ghost.isShown()) return this._input.scrollHeight;
    this._resonant.flush();
    return Math.max(this._input.scrollHeight, this._host.querySelector('.pe-mirror').scrollHeight);
  }

  setMarks(marks) {
    this._follow();
    this._marks.render(this._input.value, marks || []);
  }

  showPreview(segments) {
    this._follow();
    this._host.classList.toggle('pe-previewing', !!segments);
    this._preview.hidden = !segments;
    if (!segments) return;
    const doc = this._host.ownerDocument;
    const fragment = doc.createDocumentFragment();
    for (const segment of segments) {
      if (!segment.className) { fragment.appendChild(doc.createTextNode(segment.text)); continue; }
      const mark = doc.createElement('mark');
      mark.className = segment.className;
      mark.textContent = segment.text;
      fragment.appendChild(mark);
    }
    fragment.appendChild(doc.createTextNode('\n'));
    this._preview.replaceChildren(fragment);
  }

  _buildDom() {
    const adopted = this._options.field || null;
    this._host.insertAdjacentHTML('beforeend', `${MarkLayer.MARKUP}${GhostLayer.MARKUP}`);
    this._input = adopted || this._createField(this._options.multiline !== false);
    this._host.insertAdjacentHTML('beforeend', PREVIEW);
    this._host.classList.toggle('pe-single', this._input.tagName !== 'TEXTAREA');
    if (this._options.text != null) this._input.value = String(this._options.text);
    if (this._options.placeholder) this._input.placeholder = this._options.placeholder;
    if (!adopted) return;
    this._overlay = new FieldOverlay(this._host, adopted);
    this._overlay.start();
  }

  _createField(multiline) {
    const field = this._host.ownerDocument.createElement(multiline ? 'textarea' : 'input');
    if (!multiline) field.type = 'text';
    field.className = 'pe-input';
    field.spellcheck = true;
    this._host.appendChild(field);
    return field;
  }

  _follow() {
    if (this._overlay) this._overlay.sync();
  }

  _report(handlers) {
    this._listen('input', (event) => handlers.change({ inputType: event.inputType || '' }));
    this._listen('keydown', (event) => { if (!event.isComposing && !this._composing && !event.defaultPrevented) handlers.key(event); });
    for (const [type, how] of Object.entries(SELECTION_EVENTS)) this._listen(type, () => handlers.selection(how));
    this._listen('scroll', () => { this._ghost.syncScroll(); this._marks.syncScroll(); handlers.scroll(); });
    this._listen('blur', () => handlers.blur());
    this._listen('mousedown', () => handlers.press());
    this._listen('copy', (event) => handlers.clipboard(event, false));
    this._listen('cut', (event) => handlers.clipboard(event, true));
    this._listen('compositionstart', () => { this._composing = true; });
    this._listen('compositionend', () => { this._composing = false; });
    if (!this._overlay) return;
    this._valueWatch = new FieldValueWatch(this._input, () => handlers.reset());
    this._valueWatch.start();
  }

  _listen(type, listener) {
    this._input.addEventListener(type, listener);
    this._listeners.push([type, listener]);
  }
}

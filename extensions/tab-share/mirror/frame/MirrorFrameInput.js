class MirrorFrameInput {
  static MOVE_MS = 50;
  static TAP_FOCUS_MS = 700;
  static BUTTONS = ['left', 'middle', 'right'];
  static NAMED_KEYS = new Set([
    'Enter', 'Backspace', 'Tab', 'Escape', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown',
  ]);

  static TEXT_ENTRY = 'input, textarea, [contenteditable]';

  constructor({ view, ids, policy, position, send, now }) {
    this._view = view;
    this._document = view.document;
    this._ids = ids;
    this._policy = policy;
    this._position = position;
    this._send = send;
    this._now = now;
    this._interactive = false;
    this._pointerType = 'mouse';
    this._pointerDownAt = -Infinity;
    this._movedAt = -Infinity;
  }

  start() {
    const on = (type, handler) => this._document.addEventListener(type, handler, true);
    on('pointerdown', (event) => this._onPointerDown(event));
    on('mousedown', (event) => this._onMouse('down', event));
    on('mouseup', (event) => this._onMouse('up', event));
    on('mousemove', (event) => this._onMouseMove(event));
    on('click', (event) => this._onClick(event));
    on('auxclick', (event) => event.preventDefault());
    on('submit', (event) => event.preventDefault());
    on('dragstart', (event) => event.preventDefault());
    on('contextmenu', (event) => { if (this._interactive) event.preventDefault(); });
    on('keydown', (event) => this._onKeyDown(event));
    on('paste', (event) => this._onPaste(event));
    on('change', (event) => this._onChange(event));
    on('focusin', (event) => this._onFocusIn(event));
  }

  setInteractive(on) {
    this._interactive = !!on;
  }

  showFocus(id) {
    if (!this._interactive || this._pointerType !== 'mouse') return;
    const element = id ? this._ids.nodeOf(id) : null;
    const focused = this._document.activeElement;
    if (element && element !== focused && element.focus) element.focus({ preventScroll: true });
    if (!element && focused && focused !== this._document.body && focused.blur) focused.blur();
  }


  _onPointerDown(event) {
    this._pointerType = event.pointerType || 'mouse';
    this._pointerDownAt = this._now();
  }

  _onMouse(kind, event) {
    if (!this._interactive || this._pointerType !== 'mouse') return;
    const message = this._pointerMessage(kind, event);
    if (message) this._send(message);
  }

  _onMouseMove(event) {
    if (this._now() - this._movedAt < MirrorFrameInput.MOVE_MS) return;
    this._movedAt = this._now();
    this._onMouse('move', event);
  }

  _onClick(event) {
    const element = this._elementOf(event);
    if (!this._localControlAt(element)) event.preventDefault();
    if (!this._interactive || this._pointerType === 'mouse' || !event.detail) return;
    const message = this._pointerMessage('click', event);
    if (message) this._send(message);
  }

  _pointerMessage(kind, event) {
    const element = this._elementOf(event);
    if (!element || this._localControlAt(element)) return null;
    return {
      t: 'el', k: kind, i: this._ids.idOf(element),
      ...this._position.spotIn(element, event.clientX, event.clientY),
      b: MirrorFrameInput.BUTTONS[event.button] || 'left',
      cc: event.detail === 2 ? 2 : 1,
    };
  }

  _elementOf(event) {
    let node = event.composedPath ? event.composedPath()[0] : event.target;
    while (node && !(node.nodeType === 1 && this._ids.idOf(node))) node = node.parentNode || node.host || null;
    return node || null;
  }

  _localControlAt(element) {
    const control = element && element.closest ? element.closest('select, input') : null;
    return control && this._policy.isLocalControl(control.localName, control.type) ? control : null;
  }


  _onKeyDown(event) {
    if (!this._interactive || this._localControlAt(this._document.activeElement)) return;
    if (this._isLocalClipboardKey(event) || !MirrorFrameInput._isForwardable(event.key)) return;
    event.preventDefault();
    this._send({ t: 'keydown', key: event.key, ctrlKey: event.ctrlKey, shiftKey: event.shiftKey, altKey: event.altKey, metaKey: event.metaKey });
  }

  static _isForwardable(key) {
    return MirrorFrameInput.NAMED_KEYS.has(key) || String(key).length === 1;
  }

  _isLocalClipboardKey(event) {
    if (!(event.ctrlKey || event.metaKey)) return false;
    const key = String(event.key).toLowerCase();
    return key === 'v' || (key === 'c' && String(this._view.getSelection() || '') !== '');
  }

  _onPaste(event) {
    if (!this._interactive) return;
    event.preventDefault();
    const text = event.clipboardData ? event.clipboardData.getData('text') : '';
    if (text) this._send({ t: 'text', s: text });
  }

  _onChange(event) {
    const control = this._localControlAt(event.target);
    if (!this._interactive || !control || !this._ids.idOf(control)) return;
    this._send({ t: 'el', k: 'set', i: this._ids.idOf(control), v: String(control.value) });
  }

  _onFocusIn(event) {
    const tapped = this._pointerType !== 'mouse' && this._now() - this._pointerDownAt < MirrorFrameInput.TAP_FOCUS_MS;
    if (!tapped || !event.target.matches || !event.target.matches(MirrorFrameInput.TEXT_ENTRY)) return;
    if (this._localControlAt(event.target)) return;
    event.target.blur();
    if (this._interactive) this._send({ t: 'kbd' });
  }
}

if (typeof module !== 'undefined') module.exports = MirrorFrameInput;

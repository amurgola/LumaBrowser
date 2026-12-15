class StageInput {
  static KEY_NAMES = {
    ' ': 'space', Enter: 'enter', Backspace: 'backspace', Tab: 'tab', Escape: 'escape', Delete: 'delete', Insert: 'insert',
    ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Home: 'home', End: 'end', PageUp: 'pageup', PageDown: 'pagedown',
  };

  static MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'NumLock']);

  static TYPED_FLUSH_MS = 160;

  static WHEEL_BATCH_MS = 90;

  static WHEEL_NOTCH_PX = 100;

  constructor({ video, send, isActive }) {
    this._video = video;
    this._send = send;
    this._isActive = isActive;
    this._typed = '';
    this._typedTimer = null;
    this._wheel = { dx: 0, dy: 0, nx: 0, ny: 0, timer: null };
  }

  key(event) {
    if (!this._isActive() || StageInput.MODIFIERS.has(event.key)) return;
    event.preventDefault();
    if (StageInput._isPlainCharacter(event)) {
      this._bufferTyped(event.key);
      return;
    }
    const key = StageInput._keyName(event.key);
    if (!key) return;
    this.flushTyped();
    this._send({ type: 'keys', keys: StageInput._combo(event, key) });
  }

  mouseUp(event) {
    if (!this._isActive()) return;
    const point = this._pointOf(event);
    if (!point) return;
    this.flushTyped();
    this._send({ type: 'click', nx: point.nx, ny: point.ny, button: StageInput._buttonName(event.button) });
  }

  wheel(event) {
    if (!this._isActive()) return;
    const point = this._pointOf(event);
    if (!point) return;
    event.preventDefault();
    this._addWheel(event, point);
    if (!this._wheel.timer) this._wheel.timer = setTimeout(() => this._sendWheel(), StageInput.WHEEL_BATCH_MS);
  }

  flushTyped() {
    clearTimeout(this._typedTimer);
    this._typedTimer = null;
    if (!this._typed) return;
    const text = this._typed;
    this._typed = '';
    this._send({ type: 'text', text });
  }

  _bufferTyped(character) {
    this._typed += character;
    clearTimeout(this._typedTimer);
    this._typedTimer = setTimeout(() => this.flushTyped(), StageInput.TYPED_FLUSH_MS);
  }

  _addWheel(event, point) {
    this._wheel.dx += event.deltaX;
    this._wheel.dy += event.deltaY;
    this._wheel.nx = point.nx;
    this._wheel.ny = point.ny;
  }

  _sendWheel() {
    const wheel = this._wheel;
    wheel.timer = null;
    const horizontal = Math.abs(wheel.dx) > Math.abs(wheel.dy);
    const delta = horizontal ? wheel.dx : wheel.dy;
    wheel.dx = 0;
    wheel.dy = 0;
    if (!delta) return;
    const direction = horizontal ? (delta > 0 ? 'right' : 'left') : (delta > 0 ? 'down' : 'up');
    const amount = Math.max(1, Math.round(Math.abs(delta) / StageInput.WHEEL_NOTCH_PX));
    this._send({ type: 'wheel', nx: wheel.nx, ny: wheel.ny, direction, amount });
  }

  _pointOf(event) {
    const box = this._video.getBoundingClientRect();
    const videoWidth = this._video.videoWidth;
    const videoHeight = this._video.videoHeight;
    if (!videoWidth || !videoHeight || !box.width || !box.height) return null;
    const scale = Math.min(box.width / videoWidth, box.height / videoHeight);
    const drawnWidth = videoWidth * scale;
    const drawnHeight = videoHeight * scale;
    const nx = (event.clientX - (box.left + (box.width - drawnWidth) / 2)) / drawnWidth;
    const ny = (event.clientY - (box.top + (box.height - drawnHeight) / 2)) / drawnHeight;
    if (nx < 0 || ny < 0 || nx > 1 || ny > 1) return null;
    return { nx, ny };
  }

  static _isPlainCharacter(event) {
    return !event.ctrlKey && !event.altKey && !event.metaKey && event.key.length === 1;
  }

  static _keyName(key) {
    if (StageInput.KEY_NAMES[key]) return StageInput.KEY_NAMES[key];
    if (/^F\d{1,2}$/.test(key)) return key.toLowerCase();
    return key.length === 1 ? key.toLowerCase() : null;
  }

  static _combo(event, key) {
    return [event.ctrlKey && 'ctrl', event.altKey && 'alt', event.shiftKey && 'shift', event.metaKey && 'win', key].filter(Boolean).join('+');
  }

  static _buttonName(button) {
    if (button === 2) return 'right';
    return button === 1 ? 'middle' : 'left';
  }
}

export default StageInput;

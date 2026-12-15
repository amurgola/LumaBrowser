export default class ClipTransport {
  static EMPTY_TIME = '0.0 / 0.0 s';

  constructor(onChange) {
    this._onChange = onChange;
    this._audio = null;
    this._frame = 0;
    this._state = { ready: false, playLabel: 'Play', timeText: ClipTransport.EMPTY_TIME, label: '' };
  }

  get state() {
    return this._state;
  }

  load(src, label) {
    this.unload();
    this._audio = new Audio(src);
    this._audio.addEventListener('ended', () => this._idle());
    this._audio.addEventListener('loadedmetadata', () => this._update({ timeText: this._timeText() }));
    this._update({ ready: true, timeText: this._timeText(), ...(label != null ? { label } : {}) });
  }

  setLabel(label) {
    this._update({ label });
  }

  togglePlay() {
    if (!this._audio) return;
    if (this._audio.paused) {
      this._audio.play().catch(() => {});
      this._update({ playLabel: 'Pause' });
      this._tick();
    } else {
      this._audio.pause();
      this._idle();
    }
  }

  stop() {
    if (!this._audio) return;
    this._audio.pause();
    this._audio.currentTime = 0;
    this._idle();
  }

  unload() {
    if (this._audio) { try { this._audio.pause(); } catch (_) {} }
    this._audio = null;
    cancelAnimationFrame(this._frame);
    this._update({ ready: false, playLabel: 'Play', timeText: ClipTransport.EMPTY_TIME });
  }

  _tick() {
    this._update({ timeText: this._timeText() });
    this._frame = requestAnimationFrame(() => this._tick());
  }

  _idle() {
    cancelAnimationFrame(this._frame);
    this._update({ playLabel: 'Play', timeText: this._timeText() });
  }

  _timeText() {
    if (!this._audio) return this._state.timeText;
    const duration = Number.isFinite(this._audio.duration) ? this._audio.duration : 0;
    return this._audio.currentTime.toFixed(1) + ' / ' + duration.toFixed(1) + ' s';
  }

  _update(change) {
    this._state = { ...this._state, ...change };
    this._onChange(this._state);
  }
}

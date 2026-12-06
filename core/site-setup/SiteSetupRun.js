class SiteSetupRun {
  static MESSAGE_MAX = 280;

  constructor({ offer, tab, report }) {
    this.offer = offer;
    this.tab = tab;
    this._report = report;
    this._ended = false;
  }

  get ended() {
    return this._ended;
  }

  async start() {
    throw new Error(`${this.constructor.name} must implement start()`);
  }

  stop() {
    throw new Error(`${this.constructor.name} must implement stop()`);
  }

  answer(_action) {
    return false;
  }

  _running(activity = '') {
    if (!this._ended) this._report({ phase: 'running', activity: SiteSetupRun.clip(activity), question: '' });
  }

  _finish(message) {
    this._end('done', message);
  }

  _fail(message) {
    this._end('failed', message || 'The setup did not finish.');
  }

  _end(phase, message) {
    if (this._ended) return;
    this._ended = true;
    this._report({ phase, message: SiteSetupRun.clip(message), activity: '', question: '' });
  }

  static clip(text) {
    const clean = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    return clean.length > SiteSetupRun.MESSAGE_MAX ? `${clean.slice(0, SiteSetupRun.MESSAGE_MAX - 3)}...` : clean;
  }

  static errorText(err) {
    return (err && err.message) || String(err);
  }
}

module.exports = SiteSetupRun;

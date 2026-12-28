export default class PollingHint {
  constructor(ctx) {
    this._ctx = ctx;
    this._timer = null;
  }

  async refresh(write) {
    this._stop();
    if (!this._available() || typeof write !== 'function') return;
    const status = await this._safeFetch();
    if (!status) return;
    this._onStatus(status);
    const { text, delay, action = null } = this.describe(status);
    write(text, action);
    if (delay) this._timer = setTimeout(() => this.refresh(write), delay);
  }

  _available() {
    throw new Error(`${this.constructor.name} must implement _available()`);
  }

  async _fetch() {
    throw new Error(`${this.constructor.name} must implement _fetch()`);
  }

  describe() {
    throw new Error(`${this.constructor.name} must implement describe()`);
  }

  _onStatus() {}

  async _safeFetch() {
    try { return await this._fetch(); } catch (_) { return null; }
  }

  _stop() {
    if (!this._timer) return;
    clearTimeout(this._timer);
    this._timer = null;
  }
}

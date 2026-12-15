export default class RamPinHint {
  static POLL_MS = 1500;

  constructor(store, getApi, onText) {
    this._store = store;
    this._api = getApi;
    this._onText = onText;
    this._timer = null;
  }

  async refresh(shown) {
    this._stop();
    if (!shown || !this._api().getRamPinStatus) return;
    const status = await this._store.loadRamPinStatus();
    if (!status) return;
    const { text, poll } = RamPinHint.describe(status);
    this._onText(text);
    if (poll) this._timer = setTimeout(() => this.refresh(true), RamPinHint.POLL_MS);
  }

  static describe(status) {
    const gb = (b) => ((b || 0) / (1024 * 1024 * 1024)).toFixed(1);
    if (status.state === 'pinning') return { text: `Pinning ${gb(status.lockedBytes)} / ${gb(status.totalBytes)} GB...`, poll: true };
    if (status.state === 'pinned') return { text: `Pinned ${gb(status.totalBytes)} GB.`, poll: false };
    if (status.state === 'error') return { text: status.error || 'Pin failed.', poll: false };
    return { text: '', poll: !!status.enabled };
  }

  _stop() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
  }
}

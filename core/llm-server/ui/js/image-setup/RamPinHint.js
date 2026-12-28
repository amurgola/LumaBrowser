import RamPinBlocker from '../setup-ui/defaults/RamPinBlocker.js';

export default class RamPinHint {
  static POLL_MS = 1500;

  constructor(store, getApi, onText) {
    this._store = store;
    this._api = getApi;
    this._onText = onText;
    this._action = null;
    this._timer = null;
  }

  async refresh(shown) {
    this._stop();
    if (!shown || !this._api().getRamPinStatus) return;
    const status = await this._store.loadRamPinStatus();
    if (!status) return;
    const { text, poll, action = null } = RamPinHint.describe(status);
    this._action = action;
    this._onText(text, action);
    if (poll) this._timer = setTimeout(() => this.refresh(true), RamPinHint.POLL_MS);
  }

  static describe(status) {
    const gb = (b) => ((b || 0) / (1024 * 1024 * 1024)).toFixed(1);
    if (status.state === 'pinning') return { text: `Pinning ${gb(status.lockedBytes)} / ${gb(status.totalBytes)} GB...`, poll: true };
    if (status.state === 'pinned') return { text: `Pinned ${gb(status.totalBytes)} GB.`, poll: false };
    if (status.state === 'error') return { ...RamPinBlocker.describe(status), poll: false };
    return { text: '', poll: !!status.enabled };
  }

  async runFix() {
    this._onText(RamPinBlocker.WAITING, null);
    const failure = await RamPinBlocker.resolve(this._api());
    if (failure) this._onText(failure, this._action);
    else await this.refresh(true);
  }

  _stop() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
  }
}

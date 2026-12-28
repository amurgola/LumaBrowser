import PollingHint from './PollingHint.js';
import RamPinBlocker from './RamPinBlocker.js';

export default class RamPinHint extends PollingHint {
  static POLL_MS = 1500;

  constructor(ctx, prefs) {
    super(ctx);
    this._prefs = prefs;
  }

  static gb(bytes) {
    return ((bytes || 0) / (1024 * 1024 * 1024)).toFixed(1);
  }

  describe(status) {
    const gb = RamPinHint.gb;
    if (status.state === 'pinning') return { text: `Pinning ${gb(status.lockedBytes)} / ${gb(status.totalBytes)} GB...`, delay: RamPinHint.POLL_MS };
    if (status.state === 'pinned') return { text: `Pinned ${gb(status.totalBytes)} GB.`, delay: 0 };
    if (status.state === 'error') return RamPinHint._failure(status);
    return { text: '', delay: status.enabled ? RamPinHint.POLL_MS : 0 };
  }

  runFix() {
    return RamPinBlocker.resolve(this._ctx.api);
  }

  static _failure(status) {
    const { text, action } = RamPinBlocker.describe(status);
    return action ? { text, delay: 0, action } : { text, delay: 0 };
  }

  _available() {
    return !!(this._ctx.api && this._ctx.api.getRamPinStatus);
  }

  async _fetch() {
    const r = await this._ctx.api.getRamPinStatus();
    return r && r.success ? r.status : null;
  }

  _onStatus(status) {
    this._prefs.ramPinStatus = status;
  }
}

import PollingHint from './PollingHint.js';

export default class HelperModelHint extends PollingHint {
  static START_POLL_MS = 1500;

  constructor(ctx) {
    super(ctx);
  }

  static firstLine(text) {
    return String(text).split('\n')[0];
  }

  describe(status) {
    if (!status.enabled) return { text: '', delay: 0 };
    if (!status.modelInstalled) return { text: status.modelPath ? 'Model file not found.' : 'Pick a model file below.', delay: 0 };
    if (status.state === 'ready') {
      return { text: 'Ready as ' + (status.ref || 'helper') + (status.device != null && status.device !== '' ? ' on GPU ' + status.device : '') + '.', delay: 0 };
    }
    if (status.state === 'error' || status.error) {
      return { text: status.error ? HelperModelHint.firstLine(status.error) : 'Helper failed to start.', delay: 0 };
    }
    return { text: 'Loading...', delay: HelperModelHint.START_POLL_MS };
  }

  _available() {
    return !!(this._ctx.api && this._ctx.api.getHelperModelStatus);
  }

  async _fetch() {
    const r = await this._ctx.api.getHelperModelStatus();
    return r && r.success ? r.status : null;
  }
}

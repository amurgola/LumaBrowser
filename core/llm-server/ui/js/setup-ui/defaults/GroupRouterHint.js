import PollingHint from './PollingHint.js';

export default class GroupRouterHint extends PollingHint {
  static DOWNLOAD_POLL_MS = 1000;

  static START_POLL_MS = 1500;

  constructor(ctx) {
    super(ctx);
  }

  static firstLine(text) {
    return String(text).split('\n')[0];
  }

  describe(status) {
    if (!status.enabled) return { text: '', delay: 0 };
    if (status.download) {
      const mb = (b) => Math.round((b || 0) / (1024 * 1024));
      return { text: `Downloading model ${mb(status.download.received)} / ${mb(status.download.total)} MB...`, delay: GroupRouterHint.DOWNLOAD_POLL_MS };
    }
    if (!status.modelInstalled) {
      if (status.error) return { text: GroupRouterHint.firstLine(status.error), delay: 0 };
      return { text: 'Preparing model download...', delay: GroupRouterHint.DOWNLOAD_POLL_MS };
    }
    if (status.state === 'ready') {
      return { text: status.lastLatencyMs != null ? `Ready, ${status.lastLatencyMs} ms last message.` : 'Ready.', delay: 0 };
    }
    if (status.state === 'error' || status.error) {
      return { text: status.error ? GroupRouterHint.firstLine(status.error) : 'Router failed to start.', delay: 0 };
    }
    return { text: 'Starting...', delay: GroupRouterHint.START_POLL_MS };
  }

  _available() {
    return !!(this._ctx.api && this._ctx.api.getGroupRouterStatus);
  }

  async _fetch() {
    const r = await this._ctx.api.getGroupRouterStatus();
    return r && r.success ? r.status : null;
  }
}

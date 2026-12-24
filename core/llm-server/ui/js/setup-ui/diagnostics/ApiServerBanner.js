import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';

export default class ApiServerBanner {
  static SETTINGS_TAB = 'apimcp';

  static MARKUP = '<strong>The local API server is not running:</strong> <span res="why"></span>. Extension tabs, the Dashboard '
    + 'and the CLI need it. LumaBrowser keeps retrying the port; to move it, '
    + UiParts.button({
      label: 'open Settings > API & MCP', on: 'openSettings', tone: 'link', data: { 'open-settings': '' },
    }) + '.';

  constructor(doc, api, bannerId = 'apiServerBanner') {
    this._doc = doc;
    this._api = api || null;
    this._bannerId = bannerId;
    this._view = null;
  }

  async render() {
    const server = this._api && this._api.apiServer;
    let status = null;
    if (server && typeof server.status === 'function') {
      try { status = await server.status(); } catch (_) { status = null; }
    }
    const view = this._mounted();
    if (!view) return;
    view.set(ApiServerBanner.view(status));
    await view.settled();
  }

  static view(status) {
    if (!status || !status.enabled || status.listening) return { shown: false, why: '' };
    const port = status.port || status.configuredPort || 3000;
    const owner = status.conflict && status.conflict.owner ? ` by ${status.conflict.owner}` : ' by another program';
    const inUse = /EADDRINUSE|in use/i.test(status.error || '') || !!(status.conflict && status.conflict.kind !== 'unknown');
    return { shown: true, why: inUse ? `port ${Number(port)} is in use${owner}` : (status.error || 'it could not start') };
  }

  _mounted() {
    if (this._view) return this._view;
    const banner = this._doc.getElementById(this._bannerId);
    if (!banner) return null;
    banner.setAttribute('res-attr', '{ hidden: !shown }');
    this._view = new ResonantView({
      markup: ApiServerBanner.MARKUP,
      state: { shown: false, why: '' },
      handlers: { openSettings: () => this._openSettings() },
    }).mount(banner);
    return this._view;
  }

  _openSettings() {
    if (!this._api || typeof this._api.openAppSettings !== 'function') return;
    Promise.resolve(this._api.openAppSettings(ApiServerBanner.SETTINGS_TAB)).catch(() => {});
  }
}

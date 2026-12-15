import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import UpdateControls from './UpdateControls.js';

export default class AboutPanel {
  static PRODUCT_NAME = 'LumaBrowser';

  static HOST_ID = 'aboutPaneBody';

  constructor(hooks) {
    this._updates = new UpdateControls(hooks);
    this._view = null;
    this._loaded = false;
  }

  async load() {
    if (this._loaded || !this._mount()) return;
    try {
      const data = await window.electronAPI.getLicenses();
      this._view.set(AboutPanel._product(data)).flush();
      await this._updates.wire(this._view);
      this._loaded = true;
    } catch (err) {
      console.error('Failed to load license info:', err);
    }
  }

  static productName(name) {
    return (name && /luma/i.test(name) && name !== 'lumabrowser') ? name : AboutPanel.PRODUCT_NAME;
  }

  static _product(data) {
    return {
      appName: AboutPanel.productName(data.name),
      appVersion: `v${data.version || '1.0.0'}`,
      appLicense: data.appLicense || 'No license file found.',
      thirdParty: data.thirdParty || 'No third-party licenses found.',
    };
  }

  _mount() {
    if (this._view) return true;
    const host = document.getElementById(AboutPanel.HOST_ID);
    if (!host) return false;
    this._view = new ResonantView({
      state: { appName: AboutPanel.PRODUCT_NAME, appVersion: '', appLicense: '', thirdParty: '', ...UpdateControls.INITIAL_STATE },
      handlers: this._updates.handlers(),
    }).mount(host);
    return true;
  }
}

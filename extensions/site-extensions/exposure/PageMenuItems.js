const PageScripts = require('../runtime/PageScripts');
const SiteMatch = require('../SiteMatch');

class PageMenuItems {
  static ID = 'site-extensions.create';

  constructor({ browser, launcher, announce }) {
    this._browser = browser;
    this._launcher = launcher;
    this._announce = announce;
  }

  contribution() {
    return { id: PageMenuItems.ID, items: (context) => this.items(context) };
  }

  items({ tabId, url, params = {}, zoomFactor = 1 } = {}) {
    const site = SiteMatch.siteOf(url);
    if (tabId == null || !site) return [];
    return [{ label: `Create site extension for ${site}`, click: () => this.create(tabId, params, zoomFactor) }];
  }

  async create(tabId, params, zoomFactor) {
    const element = await this._elementAt(tabId, params, zoomFactor);
    this._announce(await this._launcher.open({ tabId, element }));
  }

  async _elementAt(tabId, params, zoomFactor) {
    const zoom = Number(zoomFactor) > 0 ? Number(zoomFactor) : 1;
    try {
      const reply = await this._browser.executeJs(tabId, PageScripts.elementAt((Number(params.x) || 0) / zoom, (Number(params.y) || 0) / zoom));
      return (reply && reply.success && reply.data && reply.data.result) || null;
    } catch (_) {
      return null;
    }
  }
}

module.exports = PageMenuItems;

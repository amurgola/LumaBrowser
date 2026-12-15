import ResonantView from '/llm-ui/js/resonant/ResonantView.js';

export default class NewTabView {
  static TILE = '<a class="nt-site" res-attr="{ href: url, title: tooltip }">'
    + '<span class="nt-icon"><img alt="" res-display="showIcon" res-attr="{ src: icon || null }" res-onerror="res.iconFailed">'
    + '<span res-prop="letter" res-display="!showIcon"></span></span>'
    + '<span class="nt-name" res-prop="name"></span>'
    + '<button class="nt-remove" type="button" title="Remove" res-attr="{ \'aria-label\': removeLabel }" res-onclick="res.hide">×</button>'
    + '</a>';

  static PLACEHOLDER = 'Search the web';

  constructor(win, doc) {
    this._win = win;
    this._doc = doc;
    this._api = win.lumaNewTab;
    this._view = new ResonantView({
      templates: { ntSite: NewTabView.TILE },
      state: { query: '', placeholder: NewTabView.PLACEHOLDER, sites: [] },
      handlers: {
        search: (_item, event) => this._search(event),
        hide: (site, event) => this._hide(site, event),
        iconFailed: (site) => { site.showIcon = false; },
      },
    });
  }

  async start() {
    this._view.mount(this._doc.body);
    await this._load();
  }

  settled() {
    return this._view.settled();
  }

  async _load() {
    if (!this._api) return;
    const data = await this._api.data();
    if (!data) return;
    this._view.set({
      placeholder: data.engine && data.engine.name ? `Search ${data.engine.name}` : NewTabView.PLACEHOLDER,
      sites: (data.sites || []).map((site) => NewTabView._tile(site)),
    });
  }

  async _search(event) {
    event.preventDefault();
    const url = this._api ? await this._api.search(this._view.state.query) : null;
    if (url) this._win.location.href = url;
  }

  async _hide(site, event) {
    event.preventDefault();
    event.stopPropagation();
    if (this._api) await this._api.hide(site.url);
    const sites = this._view.state.sites;
    const index = sites.findIndex((candidate) => candidate.key === site.key);
    if (index >= 0) sites.splice(index, 1);
  }

  static _tile(site) {
    return {
      key: site.url,
      url: site.url,
      tooltip: site.title ? `${site.title}\n${site.url}` : site.url,
      icon: site.icon || '',
      showIcon: !!site.icon,
      letter: (site.host || site.title || '?').charAt(0).toUpperCase(),
      name: site.host || site.title || site.url,
      removeLabel: `Remove ${site.host || site.url}`,
    };
  }
}

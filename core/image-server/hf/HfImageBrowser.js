const PromiseTtlCache = require('../../shared/cache/PromiseTtlCache');
const HfModelSearch = require('../../llm-server/models/HfModelSearch');
const HfPageAddress = require('../../llm-server/models/HfPageAddress');
const HfReadme = require('../../llm-server/models/HfReadme');
const HfImageBaseMap = require('./HfImageBaseMap');
const HfImageHub = require('./HfImageHub');
const HfImageResolver = require('./HfImageResolver');
const HfImageSearchView = require('./HfImageSearchView');

class HfImageBrowser {
  static DEFAULT_LIMIT = 30;

  static OVERFETCH = Object.freeze({ all: 3, installable: 10 });

  static SEARCH_TTL_MS = 5 * 60 * 1000;

  static REPO_TTL_MS = 10 * 60 * 1000;

  static HIDDEN_NONE = Object.freeze({ addOns: 0, notInstallable: 0 });

  constructor({ hub = HfImageHub, resolver = new HfImageResolver(), readme = HfReadme, now = Date.now } = {}) {
    this._hub = hub;
    this._resolver = resolver;
    this._readme = readme;
    this._pages = new PromiseTtlCache({ ttlMs: HfImageBrowser.SEARCH_TTL_MS, capacity: 40, now });
    this._details = new PromiseTtlCache({ ttlMs: HfImageBrowser.REPO_TTL_MS, capacity: 100, now });
  }

  search(args = {}) {
    const a = args || {};
    const wanted = {
      query: String(a.query || '').trim(),
      kind: a.kind || HfImageHub.DEFAULT_KIND,
      sort: a.sort || HfModelSearch.DEFAULT_SORT,
      days: HfModelSearch.windowDays(a.days),
      installable: a.installable !== false,
      limit: Number(a.limit) > 0 ? Number(a.limit) : HfImageBrowser.DEFAULT_LIMIT,
    };
    return this._pages.get(JSON.stringify(wanted), () => this._searchFresh(wanted));
  }

  async preview(args = {}) {
    const repoId = String((args && args.repoId) || '').trim();
    try {
      return await this._details.get(repoId, () => this._previewFresh(repoId));
    } catch (err) {
      return { success: false, error: `Could not read the Hugging Face repo: ${(err && err.message) || String(err)}` };
    }
  }

  async _searchFresh(wanted) {
    const address = HfPageAddress.fromText(wanted.query);
    if (address) return this._searchAddress(address);
    const overfetch = wanted.installable ? HfImageBrowser.OVERFETCH.installable : HfImageBrowser.OVERFETCH.all;
    const fetchLimit = Math.min(HfModelSearch.WINDOW_LIMIT, wanted.limit * overfetch);
    const repos = await this._hub.search({ query: wanted.query, kind: wanted.kind, sort: wanted.sort, days: wanted.days, limit: fetchLimit });
    return this._page(repos, wanted);
  }

  async _searchAddress(address) {
    const info = await this._hub.info(address.repoId);
    return { items: [this._row(info)], hidden: { ...HfImageBrowser.HIDDEN_NONE }, address };
  }

  _page(repos, { installable, limit }) {
    const hidden = { ...HfImageBrowser.HIDDEN_NONE };
    const items = [];
    for (const repo of repos) {
      if (!HfImageSearchView.isModelRepo(repo)) { hidden.addOns += 1; continue; }
      const row = this._row(repo);
      if (installable && !row.installable) { hidden.notInstallable += 1; continue; }
      items.push(row);
    }
    return { items: items.slice(0, limit), hidden };
  }

  _row(repo, variants = this._namedVariants(repo)) {
    return HfImageSearchView.row(repo, { base: HfImageBaseMap.resolve(repo), catalogRow: this._resolver.catalogRows(repo.repoId)[0] || null, variants });
  }

  _namedVariants(repo) {
    return repo.files ? this._resolver.variants({ info: repo, listing: { files: repo.files } }, { sized: false }).variants : null;
  }

  async _previewFresh(repoId) {
    const [read, readme] = await Promise.all([this._resolver.read(repoId), this._readme.fetch(repoId).catch(() => null)]);
    const { variants, recommended } = this._resolver.variants(read);
    return { preview: HfImageSearchView.detail({ row: this._row(read.info, variants), info: read.info, variants, recommended, readme }) };
  }
}

module.exports = HfImageBrowser;

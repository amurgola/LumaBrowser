const BuilderMeta = require('./BuilderMeta');
const BuilderToolSpecs = require('./BuilderToolSpecs');
const WorkTab = require('./WorkTab');

class BuilderTools {
  static RELOAD_TIMEOUT_MS = 15000;
  static NOT_BOUND = 'this conversation has no site: ask the user to right-click the page or its tab and choose "Create site extension"';
  static NOT_OPEN = 'No tab is open on this site, so it was saved without being tried. Ask the user to open the site, then check it there.';
  static CHECK_NOTE = 'Saved and applied. Look at the page (observe_page, get_element or screenshot) to confirm it does what the user asked before you say it works.';

  constructor({ service, browser = null, getChatStore = null } = {}) {
    this._service = service;
    this._browser = browser;
    this._getChatStore = getChatStore;
  }

  build() {
    const handlers = {
      [BuilderToolSpecs.LIST]: (params, ctx) => this.list(params, ctx),
      [BuilderToolSpecs.SAVE]: (params, ctx) => this.save(params, ctx),
      [BuilderToolSpecs.SET_ENABLED]: (params, ctx) => this.setEnabled(params, ctx),
      [BuilderToolSpecs.DELETE]: (params, ctx) => this.remove(params, ctx),
    };
    return BuilderToolSpecs.all().map((spec) => ({ ...spec, handler: handlers[spec.name] }));
  }

  list(_params = {}, ctx = {}) {
    const site = this._siteOf(ctx);
    if (!site) return { success: false, error: BuilderTools.NOT_BOUND };
    return { success: true, site, extensions: this._service.forSite(site).map(BuilderTools._view) };
  }

  async save(params = {}, ctx = {}) {
    const data = this._data(ctx);
    if (!data.site) return { success: false, error: BuilderTools.NOT_BOUND };
    let saved;
    try {
      saved = params.id ? this._replace(data.site, params) : this._create(data.site, params, ctx.conversationId);
    } catch (err) {
      return { success: false, error: err.message };
    }
    this._makeCurrent(ctx.conversationId, data, saved.id);
    return { success: true, ...(await this._tryOnTab(saved, data)) };
  }

  setEnabled(params = {}, ctx = {}) {
    const owned = this._owned(params.id, ctx);
    if (owned.error) return { success: false, error: owned.error };
    return { success: true, extension: BuilderTools._view(this._service.setEnabled(owned.extension.id, params.enabled === true)) };
  }

  remove(params = {}, ctx = {}) {
    const owned = this._owned(params.id, ctx);
    if (owned.error) return { success: false, error: owned.error };
    this._service.remove(owned.extension.id);
    return { success: true, deleted: owned.extension.id };
  }

  _create(site, params, conversationId) {
    return this._service.create({ ...BuilderTools._definition(params), site, conversationId: conversationId || null });
  }

  _replace(site, params) {
    const current = this._service.get(String(params.id));
    if (!current || current.site !== site) throw new Error(`this site has no site extension with id "${params.id}"; call ${BuilderToolSpecs.LIST}`);
    const updated = this._service.update(current.id, BuilderTools._definition(params));
    return updated.enabled ? updated : this._service.setEnabled(current.id, true);
  }

  _makeCurrent(conversationId, data, extensionId) {
    const store = this._getChatStore ? this._getChatStore() : null;
    if (store && conversationId && data.extensionId !== extensionId) BuilderMeta.write(store, conversationId, { ...data, extensionId });
  }

  async _tryOnTab(saved, data) {
    const tab = await WorkTab.find(this._browser, data);
    if (!tab) return { extension: BuilderTools._view(saved), triedOnTab: false, note: BuilderTools.NOT_OPEN };
    let status = await this._service.syncTab(tab.id, tab.url);
    const reloaded = status.stale;
    if (reloaded) status = await this._reload(tab);
    const current = this._service.get(saved.id) || saved;
    return {
      extension: BuilderTools._view(current),
      triedOnTab: true,
      runsOnThisPage: status.activeIds.includes(saved.id),
      reloaded,
      pageError: current.lastError,
      note: current.lastError ? 'The page reported an error from the script. Fix it and save again with this id.' : BuilderTools.CHECK_NOTE,
    };
  }

  async _reload(tab) {
    await this._browser.refresh(tab.id);
    await this._browser.waitForLoad(tab.id, BuilderTools.RELOAD_TIMEOUT_MS);
    return this._service.syncTab(tab.id, tab.url);
  }

  _owned(id, ctx) {
    const site = this._siteOf(ctx);
    if (!site) return { error: BuilderTools.NOT_BOUND };
    const extension = id ? this._service.get(String(id)) : null;
    if (!extension || extension.site !== site) return { error: `this site has no site extension with id "${id}"; call ${BuilderToolSpecs.LIST}` };
    return { extension };
  }

  _siteOf(ctx) {
    return this._data(ctx).site || null;
  }

  _data(ctx) {
    const store = this._getChatStore ? this._getChatStore() : null;
    return BuilderMeta.read(store, ctx && ctx.conversationId);
  }

  static _definition(params) {
    return {
      name: params.name,
      description: params.description === undefined ? undefined : String(params.description || ''),
      css: String(params.css || ''),
      js: String(params.js || ''),
    };
  }

  static _view(extension) {
    return {
      id: extension.id, name: extension.name, description: extension.description, enabled: extension.enabled,
      css: extension.css, js: extension.js, lastError: extension.lastError,
    };
  }
}

module.exports = BuilderTools;

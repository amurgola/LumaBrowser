const BuilderMeta = require('./BuilderMeta');
const SiteMatch = require('../SiteMatch');
const UserTabs = require('../runtime/UserTabs');

class BuilderLauncher {
  static TITLE_PREFIX = 'Site extension: ';
  static NOT_READY = 'The chat is not ready yet; try again in a moment.';
  static NOT_A_SITE = 'Site extensions work on web pages; this tab is not showing one.';

  constructor({ service, browser, getChatStore }) {
    this._service = service;
    this._browser = browser;
    this._getChatStore = getChatStore;
  }

  async open(input = {}) {
    const store = this._getChatStore();
    if (!store) return { success: false, error: BuilderLauncher.NOT_READY };
    const target = input.extensionId ? this._forExtension(String(input.extensionId), input.tabId) : await this._forTab(input.tabId, input.element);
    if (target.error) return { success: false, error: target.error };
    const reused = BuilderLauncher._liveConversation(store, target.extension);
    const conversation = reused || store.createConversation({ title: `${BuilderLauncher.TITLE_PREFIX}${target.data.site}`, toolsEnabled: true, mode: BuilderMeta.MODE });
    BuilderMeta.write(store, conversation.id, input.code === true ? { ...target.data, openCode: true } : target.data);
    if (target.extension && !reused) this._service.linkConversation(target.extension.id, conversation.id);
    return { success: true, conversationId: conversation.id, site: target.data.site, tabId: target.data.tabId, created: !reused };
  }

  async _forTab(tabId, element) {
    const tab = (await UserTabs.list(this._browser)).find((candidate) => candidate.id === tabId) || null;
    const site = tab ? SiteMatch.siteOf(tab.url) : null;
    if (!site) return { error: BuilderLauncher.NOT_A_SITE };
    return { extension: null, data: { site, tabId, element: element || null } };
  }

  _forExtension(extensionId, tabId) {
    const extension = this._service.get(extensionId);
    if (!extension) return { error: 'That site extension no longer exists.' };
    return { extension, data: { site: extension.site, tabId: tabId == null ? null : tabId, element: null, extensionId: extension.id } };
  }

  static _liveConversation(store, extension) {
    if (!extension || !extension.conversationId) return null;
    try { return store.getConversation(extension.conversationId) || null; } catch (_) { return null; }
  }
}

module.exports = BuilderLauncher;

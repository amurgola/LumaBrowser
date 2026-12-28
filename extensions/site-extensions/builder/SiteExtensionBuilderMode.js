const BuilderMeta = require('./BuilderMeta');
const BuilderPrompt = require('./BuilderPrompt');
const BuilderTools = require('./BuilderTools');
const BuilderToolSpecs = require('./BuilderToolSpecs');
const WorkTab = require('./WorkTab');

class SiteExtensionBuilderMode {
  static ID = BuilderMeta.MODE;
  static LABEL = 'Site extension';
  static TEMPERATURE = 0.2;
  static MAX_ITERATIONS = 30;
  static UNBOUND_REPLY = 'To make a site extension, right-click a page or its tab and choose "Create site extension".';

  static PAGE_TOOLS = Object.freeze([
    'observe_page', 'get_element', 'get_source', 'screenshot', 'extract_data', 'wait_for', 'locate',
    'click', 'click_at', 'type', 'press_key', 'scroll', 'select_option', 'navigate',
  ]);

  constructor({ service, browser = null, getChatStore = null, codeSync = null } = {}) {
    if (!service) throw new Error('SiteExtensionBuilderMode requires the service');
    this._service = service;
    this._browser = browser;
    this._getChatStore = getChatStore;
    this._codeSync = codeSync;
    this._tools = new BuilderTools({ service, browser, getChatStore });
  }

  descriptor() {
    return {
      id: SiteExtensionBuilderMode.ID,
      label: SiteExtensionBuilderMode.LABEL,
      description: 'Writes a script that changes how one site looks or behaves, and runs it on every visit.',
      requirements: ['llm'],
      hidden: true,
      agent: true,
      choices: false,
      keepsTitle: true,
      buildTurn: (args) => this.buildTurn(args),
      workspaceRoot: (args) => this.workspaceRoot(args),
    };
  }

  workspaceRoot({ meta, conversationId } = {}) {
    const data = meta && meta.data ? BuilderMeta.dataOf(meta) : BuilderMeta.read(this._chatStore(), conversationId);
    const extension = data.extensionId ? this._service.get(data.extensionId) : null;
    if (!extension || !this._codeSync) return null;
    return { root: this._codeSync.open(extension), label: extension.name };
  }

  async buildTurn({ meta, conversationId } = {}) {
    const data = meta && meta.data ? BuilderMeta.dataOf(meta) : BuilderMeta.read(this._chatStore(), conversationId);
    if (!data.site) return SiteExtensionBuilderMode._unboundTurn();
    const tab = await WorkTab.find(this._browser, data);
    const tools = this._tools.build();
    return {
      systemPrompt: BuilderPrompt.build({
        site: data.site, tab, element: data.element || null, extensions: this._service.forSite(data.site), current: data.extensionId || null,
      }),
      temperature: SiteExtensionBuilderMode.TEMPERATURE,
      agent: true,
      tools,
      allowedTools: [...(tab ? SiteExtensionBuilderMode.PAGE_TOOLS : []), ...BuilderToolSpecs.NAMES],
      ...(tab ? { workTabId: tab.id } : { noBrowser: true }),
      agentBudget: { maxIterations: SiteExtensionBuilderMode.MAX_ITERATIONS },
    };
  }

  static _unboundTurn() {
    return {
      systemPrompt: `Reply only: ${JSON.stringify(SiteExtensionBuilderMode.UNBOUND_REPLY)}`,
      agent: true,
      allowedTools: [],
      noBrowser: true,
    };
  }

  _chatStore() {
    try { return (this._getChatStore && this._getChatStore()) || null; } catch (_) { return null; }
  }
}

module.exports = SiteExtensionBuilderMode;

import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import Stylesheet from '../../../core/llm-server/ui/js/dom/Stylesheet.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SetupInvoke from '../../../core/llm-server/ui/js/setup-ui/extensions/SetupInvoke.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import UiTemplates from '../../../core/llm-server/ui/js/templates/UiTemplates.js';
import AgentCard from './AgentCard.js';
import AgentEditRequest from './AgentEditRequest.js';
import AgentForm from './AgentForm.js';
import AgentKnowledgeSection from './AgentKnowledgeSection.js';

export default class AgentsTab {
  static CSS_ID = 'am-css';
  static CSS_HREF = '/llm-ui/ext/agent-manager/setup-ui.css';

  static HEAD_HTML = '<div><h2 class="luma-title">Agents</h2>'
    + '<p class="luma-sub">Build focused sub-agents the chat can delegate to. '
    + 'Each agent has its own system prompt, tools, and model. Give chat access '
    + 'to <code>list_agents</code> + <code>chat_with_agent</code> in the Tools menu '
    + 'to let it use them.</p></div>';

  static EMPTY_HTML = '<div class="luma-empty" res-display="!formOpen">No agents yet. Click “Create an agent” to add one.</div>';

  static MARKUP = '<div class="luma-error" res="loadError" res-display="loadError"></div>'
    + '<div res-display="!loadError">'
    + '<div class="luma-head">' + AgentsTab.HEAD_HTML + '<div class="am-head-actions">'
    + UiParts.button({ label: 'Import agent…', on: 'importAgent' })
    + UiParts.button({ label: 'Create an agent', on: 'create', tone: 'primary' })
    + '</div></div>'
    + '<div res="notices" res-use="notice"></div>'
    + AgentForm.TEMPLATE
    + '<div class="luma-list" res="agents" res-use="agentCard" res-empty="noAgents" res-container></div>'
    + '</div>';

  constructor(el, api) {
    this._el = el;
    this._api = api;
    this._inv = SetupInvoke.unwrapping(api);
    this._agents = [];
    this._toolGroups = [];
    this._models = [];
    this._defaultRef = null;
    this._editing = null;
    this._knowledge = null;
    this._onEditRequest = () => this._heardEditRequest();
    this._view = new ResonantView({
      markup: AgentsTab.MARKUP,
      templates: { ...AgentCard.TEMPLATES, ...AgentForm.TEMPLATES, noAgents: AgentsTab.EMPTY_HTML },
      state: { loadError: '', formOpen: false, form: this._draft(null), notices: [], agents: [] },
      handlers: this._handlers(),
    });
  }

  mount() {
    Stylesheet.link(AgentsTab.CSS_ID, AgentsTab.CSS_HREF);
    this._el.classList.add('luma-setup');
    this._view.mount(this._el);
    window.addEventListener(AgentEditRequest.EVENT, this._onEditRequest);
    return this.refresh().then(() => this.openRequested());
  }

  _heardEditRequest() {
    if (this._el.isConnected) { this.openRequested(); return; }
    window.removeEventListener(AgentEditRequest.EVENT, this._onEditRequest);
  }

  async openRequested() {
    const id = AgentEditRequest.take();
    if (id === null) return;
    await this.refresh();
    const agent = this._agents.find((candidate) => String(candidate.id) === id);
    if (!agent) return;
    await this.openForm(agent);
    await this._view.settled();
    const form = this._el.querySelector('form.luma-form');
    if (form && typeof form.scrollIntoView === 'function') form.scrollIntoView({ block: 'start' });
  }

  settled() {
    return this._view.settled();
  }

  async refresh() {
    try {
      const [ag, tg, ml] = await Promise.all([this._inv('list'), this._inv('tools'), this._api.llmDiagAPI.listModels()]);
      this._agents = (ag && ag.agents) || [];
      this._toolGroups = (tg && tg.groups) || [];
      this._models = (ml && ml.models) || [];
      this._defaultRef = (ml && ml.defaultRef) || null;
    } catch (e) {
      this._agents = [];
      this._toolGroups = [];
      this._models = [];
      this._view.set({ loadError: 'Failed to load agents: ' + e.message });
      return;
    }
    this._view.set({ loadError: '' });
    this._showAgents();
  }

  async openForm(agent) {
    this._editing = agent || null;
    const draft = this._draft(this._editing);
    this._view.set({ formOpen: true, form: draft });
    this._knowledge = new AgentKnowledgeSection({
      draft: this._view.state.form,
      agent: this._editing,
      inv: (action, payload) => this._inv(action, payload),
      onDocsChanged: (docs) => this._syncKbCount(docs),
    });
    this._knowledge.show(agent ? await this._loadDocs(agent.id) : []);
  }

  closeForm() {
    this._editing = null;
    this._knowledge = null;
    this._view.set({ formOpen: false });
  }

  async saveForm(draft) {
    const { patch, error } = AgentForm.collect(draft);
    draft.error = error || '';
    if (error) return;
    try {
      if (this._editing) await this._inv('update', { id: this._editing.id, patch });
      else await this._inv('create', patch);
      this.closeForm();
      await this.refresh();
    } catch (e) {
      draft.error = e.message;
    }
  }

  async deleteAgent(id) {
    try {
      await this._inv('delete', { id });
      await this.refresh();
    } catch (e) {
      await Dialogs.alert('Delete failed: ' + e.message);
    }
  }

  async exportAgent(agent) {
    this._setNotice(null);
    try {
      const r = await this._inv('export', { id: agent.id });
      if (r.canceled) return;
      this._setNotice({ kind: 'ok', title: 'Exported "' + agent.name + '" to ' + r.filePath, lines: [] });
    } catch (e) {
      this._setNotice({ kind: 'bad', title: 'Export failed', lines: [e.message] });
    }
  }

  async importAgent() {
    this._setNotice(null);
    try {
      const r = await this._inv('import');
      if (r.canceled) return;
      const docCount = (r.kb && r.kb.documents) || 0;
      const warnings = r.warnings || [];
      this._setNotice({
        kind: warnings.length ? 'warn' : 'ok',
        title: 'Imported "' + r.agent.name + '"' + (docCount ? ' with ' + AgentCard.plural(docCount, 'knowledge doc') : ''),
        lines: warnings,
      });
      await this.refresh();
    } catch (e) {
      this._setNotice({ kind: 'bad', title: 'Import failed', lines: [e.message] });
    }
  }

  modelLabel(ref) {
    if (!ref) return 'App default';
    const model = this._models.find((x) => x.ref === ref);
    return model ? model.label : AgentForm.UNAVAILABLE_PREFIX + ref;
  }

  _handlers() {
    const agentOf = (row) => this._agents.find((agent) => String(agent.id) === row.id);
    return {
      create: () => this.openForm(null),
      importAgent: () => this.importAgent(),
      edit: (row) => this.openForm(agentOf(row)),
      exportAgent: (row) => this.exportAgent(agentOf(row)),
      deleteAgent: (row) => this._confirmDelete(agentOf(row)),
      dismissNotice: () => this._setNotice(null),
      cancel: () => this.closeForm(),
      save: (_none, event) => { event.preventDefault(); this.saveForm(this._view.state.form); },
      kbAdd: () => this._knowledge && this._knowledge.add(),
      kbAddFolder: () => this._knowledge && this._knowledge.addFolder(),
      kbRemove: (doc) => this._knowledge && this._knowledge.remove(doc.id),
    };
  }

  async _confirmDelete(agent) {
    if (await Dialogs.confirm('Delete agent "' + agent.name + '"?')) this.deleteAgent(agent.id);
  }

  _draft(agent) {
    return AgentForm.draft({
      agent,
      models: this._models,
      defaultRef: this._defaultRef,
      toolGroups: this._toolGroups,
      modelLabel: (ref) => this.modelLabel(ref),
    });
  }

  _showAgents() {
    this._view.set({ agents: this._agents.map((agent) => AgentCard.row(agent, this.modelLabel(agent.modelRef))) });
  }

  _setNotice(notice) {
    this._view.set({ notices: notice ? [UiTemplates.notice(notice, { cls: 'am-notice' })] : [] });
  }

  _syncKbCount(docs) {
    if (!this._editing) return;
    const agent = this._agents.find((x) => x.id === this._editing.id);
    if (!agent) return;
    agent.kbDocs = docs.length;
    this._showAgents();
  }


  async _loadDocs(agentId) {
    try {
      return (await this._inv('kb.list', { agentId })).documents || [];
    } catch (_) {
      return [];
    }
  }
}

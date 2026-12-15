import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import McpServerCard from './McpServerCard.js';
import McpServerForm from './McpServerForm.js';

export default class McpServersTab {
  static CSS_ID = 'mcpc-css';
  static CSS_HREF = '/llm-ui/ext/mcp-connector/setup-ui.css';

  static HEAD_HTML = '<div><h2 class="luma-title">MCP Servers</h2>'
    + '<p class="luma-sub">Connect outside <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener">MCP</a> '
    + 'servers. Their tools are discovered live and added to LumaBrowser’s own MCP surface and the chat agent’s '
    + 'tool catalog. Enable each tool for chat under the Tools menu; toggle it for external clients in Settings → MCP.</p></div>';

  static EMPTY_HTML = '<div class="luma-empty" res-display="!formOpen">No servers yet. Click “Add a server” to connect one '
    + '(e.g. a stdio command like <code>npx -y @modelcontextprotocol/server-filesystem /path</code>, '
    + 'or an HTTP endpoint URL).</div>';

  static MARKUP = '<div class="luma-error" res="loadError" res-display="loadError"></div>'
    + '<div res-display="!loadError">'
    + '<div class="luma-head">' + McpServersTab.HEAD_HTML + UiParts.button({ label: 'Add a server', on: 'add', tone: 'primary' }) + '</div>'
    + McpServerForm.TEMPLATE
    + '<div class="luma-list" res="servers" res-use="mcpServer" res-empty="noServers" res-container></div>'
    + '</div>';

  constructor(el, api) {
    this._el = el;
    this._api = api;
    this._view = new ResonantView({
      markup: McpServersTab.MARKUP,
      templates: { ...McpServerCard.TEMPLATES, noServers: McpServersTab.EMPTY_HTML },
      state: { loadError: '', formOpen: false, form: McpServerForm.draft(null), servers: [] },
      handlers: {
        add: () => this.openForm(null),
        toggle: (row) => this.toggleServer(row.id, !row.enabled),
        reconnect: (row) => this.reconnect(row.id),
        edit: (row) => this.openForm(row.server),
        remove: (row) => this.deleteServer(row.id, row.name),
        cancel: () => this.closeForm(),
        save: (_none, event) => { event.preventDefault(); this.saveForm(this._view.state.form); },
      },
    });
  }

  mount() {
    McpServersTab._injectCss();
    this._el.classList.add('luma-setup');
    this._view.mount(this._el);
    return this.refresh();
  }

  settled() {
    return this._view.settled();
  }

  async refresh() {
    try {
      const result = await this._inv('list');
      this._view.set({ loadError: '', servers: ((result && result.servers) || []).map((server) => McpServerCard.row(server)) });
    } catch (e) {
      this._view.set({ loadError: 'Failed to load servers: ' + e.message });
    }
  }

  openForm(server) {
    this._view.set({ formOpen: true, form: McpServerForm.draft(server) });
  }

  closeForm() {
    this._view.set({ formOpen: false });
  }

  async toggleServer(id, enabled) {
    await this._act(() => this._inv('toggle', { id, enabled }), 'Failed: ');
  }

  async reconnect(id) {
    await this._act(() => this._inv('reconnect', { id }), 'Reconnect failed: ');
  }

  async deleteServer(id, name) {
    if (!(await Dialogs.confirm('Remove server "' + name + '"? Its tools will disappear from chat.'))) return;
    await this._act(() => this._inv('delete', { id }), 'Delete failed: ');
  }

  async saveForm(draft) {
    const { patch, error } = McpServerForm.collect(draft);
    draft.error = error || '';
    if (error) return;
    McpServersTab._saving(draft, true);
    try {
      if (draft.id) await this._inv('update', { id: draft.id, patch });
      else await this._inv('create', patch);
      this.closeForm();
      await this.refresh();
    } catch (e) {
      draft.error = e.message;
      McpServersTab._saving(draft, false);
    }
  }

  static _saving(draft, saving) {
    draft.saving = saving;
    draft.saveLabel = saving ? 'Connecting…' : McpServerForm.saveLabel(draft);
  }

  async _act(fn, failurePrefix) {
    try {
      await fn();
      await this.refresh();
    } catch (e) {
      await Dialogs.alert(failurePrefix + e.message);
    }
  }

  async _inv(action, payload) {
    const r = await this._api.invoke(action, payload);
    if (!r || !r.success) throw new Error((r && r.error) || (action + ' failed'));
    return r.result;
  }

  static _injectCss() {
    if (document.getElementById(McpServersTab.CSS_ID)) return;
    const link = document.createElement('link');
    link.id = McpServersTab.CSS_ID;
    link.rel = 'stylesheet';
    link.href = McpServersTab.CSS_HREF;
    document.head.appendChild(link);
  }
}

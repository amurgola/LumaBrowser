import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import Stylesheet from '../../../core/llm-server/ui/js/dom/Stylesheet.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SetupInvoke from '../../../core/llm-server/ui/js/setup-ui/extensions/SetupInvoke.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import SshConnectionCard from './SshConnectionCard.js';
import SshConnectionForm from './SshConnectionForm.js';

export default class SshConnectionsTab {
  static CSS_ID = 'ssh-css';
  static CSS_HREF = '/llm-ui/ext/ssh/setup-ui.css';

  static HEAD_HTML = '<div><h2 class="luma-title">SSH</h2>'
    + '<p class="luma-sub">Save connections to your servers. The chat agent, MCP clients and the REST API can then run '
    + 'commands on them with the <code>ssh_run</code> tool. A connection opens when it is first used and stays open. '
    + 'Passwords and key passphrases are sealed by the OS keychain and are never shown to a model.</p></div>';

  static EMPTY_HTML = '<div class="luma-empty" res-display="!formOpen">No connections yet. Click “Add a connection” to '
    + 'save a server, then “Connect” to check the sign-in.</div>';

  static MARKUP = '<div class="luma-error" res="loadError" res-display="loadError"></div>'
    + '<div res-display="!loadError">'
    + '<div class="luma-head">' + SshConnectionsTab.HEAD_HTML + UiParts.button({ label: 'Add a connection', on: 'add', tone: 'primary' }) + '</div>'
    + SshConnectionForm.TEMPLATE
    + '<div class="luma-list" res="connections" res-use="sshConnection" res-empty="noConnections" res-container></div>'
    + '</div>';

  constructor(el, api) {
    this._el = el;
    this._inv = SetupInvoke.unwrapping(api);
    this._view = new ResonantView({
      markup: SshConnectionsTab.MARKUP,
      templates: { ...SshConnectionCard.TEMPLATES, noConnections: SshConnectionsTab.EMPTY_HTML },
      state: { loadError: '', formOpen: false, form: SshConnectionForm.draft(null), connections: [] },
      handlers: {
        add: () => this.openForm(null),
        toggle: (row) => this.toggleConnection(row),
        edit: (row) => this.openForm(row.connection),
        forgetHostKey: (row) => this.forgetHostKey(row.id, row.name),
        remove: (row) => this.deleteConnection(row.id, row.name),
        cancel: () => this.closeForm(),
        save: (_none, event) => { event.preventDefault(); this.saveForm(this._view.state.form); },
      },
    });
  }

  mount() {
    Stylesheet.link(SshConnectionsTab.CSS_ID, SshConnectionsTab.CSS_HREF);
    this._el.classList.add('luma-setup');
    this._view.mount(this._el);
    return this.refresh();
  }

  settled() {
    return this._view.settled();
  }

  async refresh() {
    try {
      this._show(await this._inv('list'));
      this._view.set({ loadError: '' });
    } catch (e) {
      this._view.set({ loadError: 'Failed to load connections: ' + e.message });
    }
  }

  openForm(connection) {
    this._view.set({ formOpen: true, form: SshConnectionForm.draft(connection) });
  }

  closeForm() {
    this._view.set({ formOpen: false });
  }

  async toggleConnection(row) {
    if (row.connected) return this._act(() => this._inv('disconnect', { id: row.id }), 'Disconnect failed: ');
    SshConnectionCard.markConnecting(row);
    return this._act(() => this._inv('connect', { id: row.id }), 'Connect failed: ');
  }

  async forgetHostKey(id, name) {
    if (!(await Dialogs.confirm('Forget the saved host key of "' + name + '"? The next connection trusts whatever key the server presents then.'))) return;
    await this._act(() => this._inv('forgetHostKey', { id }), 'Failed: ');
  }

  async deleteConnection(id, name) {
    if (!(await Dialogs.confirm('Remove the connection "' + name + '"? Its saved password or passphrase is deleted too.'))) return;
    await this._act(() => this._inv('delete', { id }), 'Remove failed: ');
  }

  async saveForm(draft) {
    const { patch, error } = SshConnectionForm.collect(draft);
    draft.error = error || '';
    if (error) return;
    draft.saving = true;
    try {
      this._show(draft.id ? await this._inv('update', { id: draft.id, patch }) : await this._inv('create', patch));
      this.closeForm();
    } catch (e) {
      draft.error = e.message;
      draft.saving = false;
    }
  }

  _show(reply) {
    this._view.set({ connections: ((reply && reply.connections) || []).map((connection) => SshConnectionCard.row(connection)) });
  }

  async _act(fn, failurePrefix) {
    try {
      this._show(await fn());
    } catch (e) {
      await Dialogs.alert(failurePrefix + e.message);
      await this.refresh();
    }
  }
}

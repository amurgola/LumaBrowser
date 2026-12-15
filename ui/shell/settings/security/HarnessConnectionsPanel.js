import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class HarnessConnectionsPanel {
  static API_OFF_HINT = 'Turn on "Serve on 127.0.0.1" above first; connected agents talk to that port.';

  static ROW = '<div class="gs-row"><div class="gs-row-text">'
    + '<span class="gs-row-label" res-prop="name"></span>'
    + '<span class="gs-row-help" res-prop="status" res-style="tone ? \'gs-harness-\' + tone : \'\'"></span>'
    + '</div>'
    + '<button class="btn btn-secondary" res-prop="label" res-onclick="res.toggle" res-attr="{ disabled: disabled }"></button>'
    + '</div>';

  static ERROR_ROW = '<div class="gs-row"><span class="gs-inline-error" res-prop="error"></span></div>';

  constructor({ feedback }) {
    this._feedback = feedback;
    this._busy = false;
    this._view = new ResonantView({
      templates: { harnessRow: HarnessConnectionsPanel.ROW, 'harnessRow:error': HarnessConnectionsPanel.ERROR_ROW },
      state: { apiHint: '', harness: { rows: [], skillText: '', skillLabel: 'Install luma skill', skillQuiet: false } },
      handlers: {
        toggle: (row) => this._toggle(row),
        writeSkills: () => this._writeSkills(),
        exportConfig: (_, event) => this._export(event),
      },
    });
  }

  install() {
    this._api = window.electronAPI;
    const host = document.getElementById('gsHarnessSection');
    if (!this._api || !this._api.harnessList || !host) return;
    this._view.mount(host);
    document.addEventListener('settings:open', () => this.load());
  }

  async load() {
    if (!this._view.isMounted) return;
    try {
      const r = await this._api.harnessList();
      if (r && r.success) this._render(r);
      else this._view.state.harness.rows = [{ key: 'error', kind: 'error', error: (r && r.error) || 'Could not read agent connections' }];
    } catch (e) { console.error('harness list failed:', e); }
  }

  static describe(h) {
    const connected = h.state === 'connected';
    let status = 'Detected';
    let cls = '';
    if (h.needsRepair) { status = 'Needs repair: ' + (h.reason || 'the config changed'); cls = 'warn'; }
    else if (h.state === 'unavailable') { status = h.reason || 'Config file could not be read'; cls = 'warn'; }
    else if (connected) { status = h.model ? ('Connected, model ' + h.model) : 'Connected'; cls = 'ok'; }
    else if (!h.installed) { status = 'Not detected on this computer'; }
    const label = h.needsRepair ? 'Reconnect' : connected ? 'Disconnect' : 'Connect';
    const action = (connected && !h.needsRepair) ? 'disconnect' : 'connect';
    return { status, cls, action, label };
  }

  static row(h) {
    const { status, cls, action, label } = HarnessConnectionsPanel.describe(h);
    return { key: h.id, kind: 'harness', id: h.id, name: h.name, status, tone: cls, action, label, disabled: h.state === 'unavailable' };
  }

  static disconnectMessage(r) {
    const kept = (r && r.kept) || [];
    if (!kept.length) return 'Disconnected';
    return 'Disconnected. Kept ' + kept.length + (kept.length === 1 ? ' setting' : ' settings') + ' you changed: ' + kept.map((k) => k.path).join(', ');
  }

  static skillText(skills) {
    const n = skills.filter((s) => s.installed).length;
    if (n === skills.length && n > 0) return 'Installed for Claude Code and shared agent skills';
    return n > 0 ? 'Partly installed' : 'Teaches agents to read luma docs';
  }

  static skillButton(skills) {
    const all = skills.length > 0 && skills.every((s) => s.installed);
    return all ? { label: 'Reinstall', quiet: true } : { label: 'Install luma skill', quiet: false };
  }

  _render(data) {
    const skills = (data && data.skills) || [];
    const button = HarnessConnectionsPanel.skillButton(skills);
    this._view.set({
      apiHint: data && data.localApiEnabled === false ? HarnessConnectionsPanel.API_OFF_HINT : '',
      harness: {
        rows: ((data && data.harnesses) || []).map((h) => HarnessConnectionsPanel.row(h)),
        skillText: HarnessConnectionsPanel.skillText(skills),
        skillLabel: button.label,
        skillQuiet: button.quiet,
      },
    });
  }

  async _toggle(row) {
    if (this._busy) return;
    this._busy = true;
    row.disabled = true;
    const disconnect = row.action === 'disconnect';
    try {
      const r = disconnect ? await this._api.harnessDisconnect(row.id) : await this._api.harnessConnect(row.id);
      if (r && r.success) this._feedback.toast(disconnect ? HarnessConnectionsPanel.disconnectMessage(r) : 'Connected. Restart the agent to pick it up.', 'ok');
      else this._feedback.toast((r && r.error) || 'Could not change the connection', 'bad');
    } finally {
      this._busy = false;
      await this.load();
    }
  }

  async _writeSkills() {
    const r = await this._api.harnessWriteSkills();
    if (r && r.success) this._feedback.toast('luma skill installed', 'ok');
    else this._feedback.toast((r && r.error) || 'Could not install the skill', 'bad');
    await this.load();
  }

  async _export(ev) {
    ev.preventDefault();
    const result = await this._api.exportMcpConfig();
    if (result && result.success) this._feedback.toast('MCP config exported to ' + result.filePath, 'ok');
    else if (result && !result.canceled) this._feedback.toast(result.error || 'Export failed', 'bad');
  }
}

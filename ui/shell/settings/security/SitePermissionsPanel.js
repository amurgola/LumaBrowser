import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingsListTemplates from '../SettingsListTemplates.js';

export default class SitePermissionsPanel {
  static KINDS = [
    { key: 'camera', label: 'Camera', always: true },
    { key: 'microphone', label: 'Microphone', always: true },
    { key: 'popups', label: 'Pop-ups' },
    { key: 'notifications', label: 'Notifications' },
    { key: 'localModel', label: 'Local AI model' },
  ];

  static ROW = '<div class="gs-ide-row">'
    + '<span class="gs-ide-cell gs-ide-cell--grow gs-ide-name" res-prop="origin"></span>'
    + '<span class="gs-item-slot" res-prop="states" res-use="sitePermState"></span>'
    + SettingsListTemplates.button({ label: 'Clear', on: 'clear', table: true })
    + '</div>';

  static STATE = '<span class="gs-ide-state" res-prop="text"></span>';

  constructor() {
    this._view = new ResonantView({
      templates: { sitePermRow: SitePermissionsPanel.ROW, sitePermState: SitePermissionsPanel.STATE },
      state: { sitePerms: { rows: [] } },
      handlers: {
        clear: (row) => this._run(() => this._api.clear(row.origin)),
        clearAll: () => this._run(() => this._api.clearAll()),
      },
    });
  }

  install() {
    this._api = window.electronAPI && window.electronAPI.sitePermissions;
    const host = document.getElementById('gsSecSitePerms');
    if (!this._api || !host) return;
    this._view.mount(host);
    const tab = document.querySelector('.settings-tab[data-tab="privacy"]');
    if (tab) tab.addEventListener('click', () => { this.refresh(); });
    document.addEventListener('settings:open', () => { this.refresh(); });
    this.refresh();
  }

  static answerLabel(v) {
    if (v === 'allow') return 'Allowed';
    if (v === 'block') return 'Blocked';
    return 'Ask';
  }

  static statesOf(r) {
    const mediaSet = !!(r.camera || r.microphone);
    return SitePermissionsPanel.KINDS
      .filter((k) => (k.always ? mediaSet : !!r[k.key]))
      .map((k) => `${k.label}: ${SitePermissionsPanel.answerLabel(r[k.key])}`);
  }

  static row(r) {
    return {
      key: r.origin,
      origin: r.origin,
      states: SitePermissionsPanel.statesOf(r).map((text) => ({ key: text, text })),
    };
  }

  async refresh() {
    if (!this._view.isMounted) return;
    let rows = [];
    try { rows = await this._api.list(); } catch (_) { rows = []; }
    rows = Array.isArray(rows) ? rows : [];
    this._view.state.sitePerms.rows = rows.map((r) => SitePermissionsPanel.row(r));
  }

  async _run(op) {
    try { await op(); } catch (_) {}
    this.refresh();
  }
}

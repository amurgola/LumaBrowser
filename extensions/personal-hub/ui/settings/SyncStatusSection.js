import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class SyncStatusSection extends HubSection {
  static HOST_ID = 'syncSection';

  static MARKUP = '<div class="ext-layout-inline ext-layout-inline--space-between">'
    + '<div class="ext-status-row">'
    + '<span class="luma-dot" id="ext-hub-syncDot" res-style="dot"></span>'
    + '<span id="ext-hub-syncText" res="text"></span>'
    + '</div>'
    + HubSettingsTemplates.button('Sync everything now', 'syncAll', { id: 'ext-hub-syncAllBtn', attrs: 'disabled: running' })
    + '</div>';

  html() {
    return HubSettingsTemplates.host(SyncStatusSection.HOST_ID);
  }

  bind(container) {
    super.bind(container);
    this._mountView(SyncStatusSection.HOST_ID, {
      markup: SyncStatusSection.MARKUP,
      state: { dot: '', text: 'Loading sync status', running: false },
      handlers: { syncAll: () => this._syncAll() },
    });
  }

  async load() {
    if (!this._view) return;
    const { status } = await this.call('syncStatus');
    this._view.set(SyncStatusSection._shown(status || { running: false, calendars: [], tasks: [] })).flush();
  }

  static text(status) {
    const sources = [...(status.calendars || []), ...(status.tasks || [])];
    const failing = sources.filter((s) => s.lastStatus === 'error').length;
    const calendars = (status.calendars || []).length;
    const trackers = (status.tasks || []).length;
    const head = status.running ? 'Syncing now.' : 'Idle.';
    const parts = [`${calendars} calendar${calendars === 1 ? '' : 's'}`, `${trackers} tracker${trackers === 1 ? '' : 's'}`];
    return `${head} ${parts.join(' and ')}${failing ? `, ${failing} failing` : ''}.`;
  }

  static _shown(status) {
    const failing = [...(status.calendars || []), ...(status.tasks || [])].some((s) => s.lastStatus === 'error');
    return { dot: failing ? 'bad' : (status.running ? '' : 'ok'), text: SyncStatusSection.text(status), running: !!status.running };
  }

  _syncAll() {
    return this.act(async () => {
      await this.call('syncNow', { kind: 'all' });
      await this._tab.reloadAll();
    }, 'Sync finished.');
  }
}

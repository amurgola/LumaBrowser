import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import ExtIcons from '../../ui-kit/ui/ExtIcons.js';
import MonitorHistoryTemplates from './MonitorHistoryTemplates.js';
import MonitorText from './MonitorText.js';

export default class MonitorListView {
  static INLINE_HISTORY_LIMIT = 10;

  static ROW = '<div class="luma-dockpanel-row is-clickable" res-style="open ? \'is-open\' : \'\'" res-onclick="res.toggleHistory" '
    + 'res-attr="{ \'data-monitor-id\': id }">'
    + '<div class="luma-dockpanel-rowhead">'
    + UiParts.dot('dotTone', 'dotTitle')
    + '<span class="luma-dockpanel-rowname" res-prop="name" res-attr="{ title: name }"></span>'
    + '<span class="pcd-row-badges" res-prop="badges" res-use="pcdBadge"></span>'
    + '<span class="pcd-changes" title="Changes detected" res-prop="changeCount"></span>'
    + '<div class="luma-dockpanel-rowactions">'
    + UiParts.button({ labelProp: 'checkLabel', on: 'check', small: true, cls: 'pcd-check-btn', attrs: "title: 'Check now', disabled: checking" })
    + `<button class="luma-btn luma-btn--sm pcd-more-btn" title="More actions" aria-haspopup="menu" res-onclick="res.more">${ExtIcons.MORE}</button>`
    + '</div>'
    + '</div>'
    + '<div class="luma-dockpanel-rowmeta" res-attr="{ title: url }"><a res-prop="host" res-attr="{ href: url }" res-onclick="res.openUrl"></a></div>'
    + '<div class="luma-dockpanel-rowmeta" res-prop="meta"></div>'
    + '<div class="luma-dockpanel-rowerr" res-display="error" res-prop="error" res-attr="{ title: error }"></div>'
    + '<div class="luma-dockpanel-detail" res-display="open" res-onclick="res.stay" res-attr="{ \'data-history-for\': id }">'
    + '<div class="luma-muted" res-display="historyState === \'loading\'">Loading...</div>'
    + '<div class="luma-error" res-display="historyState === \'error\'">Could not load history.</div>'
    + '<div class="luma-empty luma-empty--plain" res-display="historyState === \'none\'">No checks yet. Click Check to run one now.</div>'
    + '<div class="pcd-history-summary" res-display="historyState === \'shown\'"><strong res-prop="changeTotal"></strong>'
    + '<span res-prop="changeWords"></span><strong res-prop="checkTotal"></strong><span res-prop="checkWords"></span></div>'
    + '<div class="luma-muted" res-display="historyState === \'shown\' && !changes.length">No changes recorded yet.</div>'
    + '<div res-prop="changes" res-use="pcdHistory"></div>'
    + '</div>'
    + '</div>';

  static TEMPLATES = {
    pcdMonitorRow: MonitorListView.ROW,
    pcdNoMonitors: UiParts.empty('No page monitors yet. Click New monitor and enter a page URL to watch for changes.'),
    pcdBadge: UiParts.badge('label', "item.tone || ''", 'title: item.title || null'),
    ...MonitorHistoryTemplates.TEMPLATES,
  };

  static STATE = { countText: '', statusText: '', monitors: [] };

  constructor(invoke) {
    this._invoke = invoke;
    this._view = null;
    this._monitors = [];
    this._expandedId = null;
    this._history = null;
  }

  attach(view) {
    this._view = view;
  }

  monitor(id) {
    return this._monitors.find((m) => m.id === id) || null;
  }

  get expandedId() {
    return this._expandedId;
  }

  collapse(id) {
    if (this._expandedId === id) this._expandedId = null;
  }

  render(monitors) {
    this._monitors = monitors;
    this._show();
  }

  tick() {
    this._show();
  }

  toggleHistory(monitorId) {
    this._expandedId = this._expandedId === monitorId ? null : monitorId;
    this._history = null;
    this._show();
    if (this._expandedId) this.loadInlineHistory(this._expandedId);
  }

  async loadInlineHistory(monitorId) {
    if (this._expandedId !== monitorId) return;
    this._history = { state: 'loading' };
    this._show();
    let next;
    try {
      const history = await this._invoke('getHistory', monitorId, MonitorListView.INLINE_HISTORY_LIMIT);
      next = (!history || history.length === 0) ? { state: 'none' } : { state: 'shown', ...MonitorHistoryTemplates.recent(history) };
    } catch (err) {
      next = { state: 'error' };
    }
    if (this._expandedId !== monitorId) return;
    this._history = next;
    this._show();
  }

  _show() {
    if (!this._view) return;
    this._view.set({
      countText: MonitorText.panelCount(this._monitors),
      statusText: MonitorText.panelStatus(this._monitors),
      monitors: this._monitors.map((m) => this._row(m)),
    });
  }

  _row(m) {
    const dot = MonitorText.dot(m);
    const open = this._expandedId === m.id;
    const history = open && this._history ? this._history : { state: 'loading' };
    const checking = m.status === 'checking';
    return {
      key: m.id,
      id: m.id,
      name: m.name || '',
      dotTone: dot.cls,
      dotTitle: dot.title,
      badges: MonitorListView._badges(m),
      changeCount: String(m.change_count || 0),
      checking,
      checkLabel: checking ? 'Checking' : 'Check',
      url: m.url || '',
      host: MonitorText.host(m.url),
      meta: MonitorText.meta(m),
      error: m.last_error || '',
      open,
      historyState: history.state,
      changeTotal: history.changeCount || '',
      changeWords: history.changeWords || '',
      checkTotal: history.checkCount || '',
      checkWords: history.checkWords || '',
      changes: history.changes || [],
    };
  }

  static _badges(m) {
    const selCount = Array.isArray(m.selectors) ? m.selectors.length : 0;
    const badges = [];
    if (!m.enabled) badges.push({ key: 'paused', label: 'Paused', tone: 'muted', title: '' });
    if (m.no_refresh_required) badges.push({ key: 'live', label: 'live', tone: 'accent', title: 'Watches the open tab without reloading' });
    if (selCount > 0) badges.push({ key: 'el', label: `${selCount} el`, tone: 'info', title: `Watching ${selCount} picked element${selCount !== 1 ? 's' : ''}` });
    return badges;
  }
}

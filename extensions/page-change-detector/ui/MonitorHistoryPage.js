import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import MonitorHistoryTemplates from './MonitorHistoryTemplates.js';
import MonitorText from './MonitorText.js';

export default class MonitorHistoryPage {
  static PAGE_SIZE = 25;

  static freshView(monitorId = null) {
    return { monitorId, page: 0, pageSize: MonitorHistoryPage.PAGE_SIZE, changedOnly: true };
  }

  constructor(root, { view, invoke, getMonitors, onOpenPanel }) {
    this.view = view;
    this._invoke = invoke;
    this._getMonitors = getMonitors;
    this._page = new ResonantView({
      templates: MonitorHistoryTemplates.TEMPLATES,
      state: {
        summaryText: '', monitorId: '', monitorOptions: [], changedOnly: view.changedOnly, statsText: '',
        historyItems: [], listMessage: '', listMessageClass: '', pagerShown: false, pageText: '', page: 0, totalPages: 1,
      },
      handlers: {
        openPanel: () => onOpenPanel(),
        pickMonitor: () => this._pickMonitor(),
        changesOnly: () => this._setMode(true),
        allChecks: () => this._setMode(false),
        newer: () => this._turn(-1),
        older: () => this._turn(1),
      },
    }).mount(root);
  }

  show(monitorId) {
    this.view = MonitorHistoryPage.freshView(monitorId);
    this.refresh();
  }

  refresh() {
    this._showMonitors(this.view.monitorId || this._page.state.monitorId);
    this._page.set({ changedOnly: this.view.changedOnly });
    this.loadPage();
  }

  syncMonitors() {
    this._showMonitors(this.view.monitorId);
  }

  async loadPage() {
    if (!this.view.monitorId) return this._showNoMonitor();
    const result = await this._fetchPage();
    if (!result || !Array.isArray(result.items)) {
      this._page.set({ historyItems: [], listMessage: 'Could not load history.', listMessageClass: 'luma-error' });
      return;
    }
    this._showPage(result);
  }

  _showMonitors(wanted) {
    const monitors = this._getMonitors();
    const options = MonitorHistoryTemplates.monitorOptions(monitors);
    const selected = wanted && monitors.some((m) => m.id === wanted) ? wanted : options[0].value;
    this.view.monitorId = selected || null;
    this._page.set({ summaryText: MonitorText.settingsSummary(monitors), monitorOptions: options, monitorId: selected });
  }

  _pickMonitor() {
    this.view.monitorId = this._page.state.monitorId || null;
    this.view.page = 0;
    this.loadPage();
  }

  _setMode(changedOnly) {
    if (this.view.changedOnly === changedOnly) return;
    this.view.changedOnly = changedOnly;
    this.view.page = 0;
    this._page.set({ changedOnly });
    this.loadPage();
  }

  _turn(step) {
    const next = this.view.page + step;
    if (next < 0 || next > this._page.state.totalPages - 1) return;
    this.view.page = next;
    this.loadPage();
  }

  _showNoMonitor() {
    this._page.set({
      statsText: '', historyItems: [], pagerShown: false,
      listMessage: 'Create a monitor in the panel to see its check history here.', listMessageClass: 'luma-empty',
    });
  }

  async _fetchPage() {
    const { monitorId, page, pageSize, changedOnly } = this.view;
    try {
      return await this._invoke('getHistoryPaged', monitorId, { page, pageSize, changedOnly });
    } catch (err) {
      return null;
    }
  }

  _showPage(result) {
    const { page, pageSize, changedOnly } = this.view;
    const total = result.total || 0;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const empty = result.items.length === 0;
    this._page.set({
      statsText: this._statsText(total),
      historyItems: MonitorHistoryTemplates.pageRows(result.items, changedOnly),
      listMessage: empty ? (changedOnly ? 'No changes recorded yet.' : 'No checks recorded yet.') : '',
      listMessageClass: 'luma-empty',
      pagerShown: !empty,
      page,
      totalPages,
      pageText: `Page ${page + 1} of ${totalPages}`,
    });
  }

  _statsText(total) {
    const { monitorId, changedOnly } = this.view;
    const monitor = this._getMonitors().find((m) => m.id === monitorId);
    const recorded = monitor ? `${monitor.change_count} change${monitor.change_count !== 1 ? 's' : ''} recorded` : '';
    return `${recorded}${recorded ? ', ' : ''}${total} ${changedOnly ? 'change' : 'check'}${total !== 1 ? 's' : ''} in this view`;
  }
}

import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import HistoryDayLabel from './HistoryDayLabel.js';
import FaviconTemplates from '../favicons/FaviconTemplates.js';

export default class HistoryModal {
  static LIMIT = 500;

  static SEARCH_DEBOUNCE_MS = 150;

  static DELETE_ICON = '<svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true"><path d="M3.5 3.5l7 7m0-7l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>';

  static TEMPLATES = {
    historyRow: `<div class="bd-history-row">${FaviconTemplates.ICON}`
      + '<div class="bd-row-main" res-onclick="res.open"><span class="bd-row-title" res-prop="label"></span>'
      + '<span class="bd-row-url" res-prop="url"></span></div><span class="bd-row-time" res-prop="time"></span>'
      + `<button class="bd-row-del" title="Remove from history" res-onclick="res.remove">${HistoryModal.DELETE_ICON}</button></div>`,
    'historyRow:day': '<div class="bd-day-group" res-prop="label"></div>',
    'historyRow:empty': '<div class="bd-empty" res-prop="label"></div>',
  };

  constructor({ favicons, tabActions, bounds, clearCache }) {
    this._favicons = favicons;
    this._tabActions = tabActions;
    this._bounds = bounds;
    this._clearCache = clearCache;
    this._debounce = null;
    this._view = null;
  }

  install() {
    this._ensureView();
  }

  isOpen() {
    return !!this._view && this._view.state.open;
  }

  open() {
    if (!this._ensureView()) return;
    this._view.set({ open: true, search: '' });
    this._view.flush();
    this.render('');
    this._bounds.queue();
    document.getElementById('historySearch')?.focus();
  }

  close() {
    if (this._view) {
      this._view.state.open = false;
      this._view.flush();
    }
    this._bounds.queue();
  }

  toggle() {
    if (this.isOpen()) this.close(); else this.open();
  }

  refresh() {
    if (!this._ensureView()) return;
    this.render(this._view.state.search || '');
  }

  async render(search) {
    if (!this._ensureView() || !window.historyAPI) return;
    let visits = [];
    try { visits = await window.historyAPI.list({ search: search || '', limit: HistoryModal.LIMIT }); }
    catch (e) { console.warn('history list failed:', e.message); }
    this._view.set({ rows: visits.length ? this._grouped(visits) : [HistoryModal._emptyRow(search)] });
    this._view.flush();
  }

  async clearRange() {
    const mode = this._ensureView() ? this._view.state.range : 'all';
    const { since, label } = HistoryModal.rangeFor(mode || 'all');
    const ok = await Dialogs.confirm(`Clear ${label}? This cannot be undone.`, { title: 'Clear history', okLabel: 'Clear', danger: true });
    if (!ok) return;
    await window.historyAPI.clear(since ? { since } : {});
    this.refresh();
  }

  static rangeFor(mode, now = Date.now()) {
    if (mode === 'hour') return { since: new Date(now - 3600000).toISOString(), label: 'history from the last hour' };
    if (mode === 'today') {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      return { since: d.toISOString(), label: "today's history" };
    }
    return { since: undefined, label: 'all browsing history' };
  }

  static _modal() {
    return document.getElementById('historyModal');
  }

  _ensureView() {
    if (this._view) return true;
    const modal = HistoryModal._modal();
    if (!modal) return false;
    this._view = new ResonantView({
      templates: HistoryModal.TEMPLATES,
      state: { open: false, search: '', range: 'all', rows: [] },
      handlers: this._handlers(),
    }).mount(modal);
    return true;
  }

  _handlers() {
    return {
      searchTyped: () => {
        clearTimeout(this._debounce);
        const search = this._view.state.search;
        this._debounce = setTimeout(() => this.render(search), HistoryModal.SEARCH_DEBOUNCE_MS);
      },
      iconFailed: FaviconTemplates.errorHandler(this._favicons, () => this.refresh()),
      clearHistory: () => this.clearRange(),
      clearCache: () => this._clearCache(),
      close: () => this.close(),
      backdrop: (item, event) => { if (event.target === event.currentTarget) this.close(); },
      open: (row) => { this._tabActions.navigate(row.url); this.close(); },
      remove: async (row, event) => {
        event.stopPropagation();
        await window.historyAPI.delete(row.id);
        this._removeRow(row.key);
      },
    };
  }

  _removeRow(key) {
    const rows = this._view.state.rows;
    const index = rows.findIndex((row) => row.key === key);
    if (index >= 0) rows.splice(index, 1);
    this._view.flush();
  }

  _grouped(visits) {
    const rows = [];
    let lastDay = '';
    for (const visit of visits) {
      const visitedAt = new Date(visit.visitedAt);
      const dayKey = visitedAt.toDateString();
      if (dayKey !== lastDay) {
        lastDay = dayKey;
        rows.push({ key: `day:${dayKey}`, type: 'day', label: HistoryDayLabel.format(visitedAt) });
      }
      rows.push(this._visitRow(visit, visitedAt));
    }
    return rows;
  }

  _visitRow(visit, visitedAt) {
    return {
      key: `visit:${visit.id}`,
      id: visit.id,
      type: 'visit',
      label: visit.title || visit.url,
      url: visit.url,
      time: visitedAt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
      ...this._favicons.rowIcon(visit.url, visit.title),
    };
  }

  static _emptyRow(search) {
    return { key: 'empty', type: 'empty', label: search ? 'No matching history.' : 'No browsing history yet.' };
  }
}

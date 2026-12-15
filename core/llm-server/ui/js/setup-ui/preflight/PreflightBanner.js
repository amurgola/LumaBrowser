import Clipboard from '../../dom/Clipboard.js';
import ChatIcons from '../../chat/ChatIcons.js';
import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';
import InstallProgress from '../InstallProgress.js';
import PreflightIssues from './PreflightIssues.js';
import PreflightRow from './PreflightRow.js';
import PreflightInstall from './PreflightInstall.js';

export default class PreflightBanner {
  static CHECK_DEBOUNCE_MS = 300;

  static MARKUP = '<div class="preflight-head"><span class="preflight-head-title" res="title"></span>'
    + UiParts.iconButton({ iconHtml: ChatIcons.x, name: 'Dismiss', on: 'close', cls: 'preflight-x', attrs: 'title: closeTitle' })
    + '</div><div res="rows" res-use="preflightRow" res-container></div>';

  constructor({ api, doc = document, win = window }) {
    this._api = api;
    this._doc = doc;
    this._win = win;
    this._issues = new PreflightIssues();
    this._installer = api ? new PreflightInstall(api) : null;
    this._rowState = new Map();
    this._host = null;
    this._view = null;
    this._dismissed = false;
    this._checkTimer = null;
    this._checking = false;
  }

  start() {
    if (!this._api || !this._api.getPreflight) return false;
    this._bindRecheckSignals();
    this._bindVramPressure();
    this.check();
    this._seedVram();
    return true;
  }

  async check() {
    if (this._checking) return;
    this._checking = true;
    try {
      const res = await this._api.getPreflight();
      if (res && res.success) {
        this._issues.setBoot(res.issues || []);
        this._render();
      }
    } catch (_) {} finally {
      this._checking = false;
    }
  }

  scheduleCheck() {
    if (this._checkTimer) return;
    this._checkTimer = setTimeout(() => { this._checkTimer = null; this.check(); }, PreflightBanner.CHECK_DEBOUNCE_MS);
  }

  onVramPressure(card) {
    if (this._issues.applyVramCard(card)) this._dismissed = false;
    if (!card || !Number.isInteger(card.card)) return;
    this._render();
  }

  _bindRecheckSignals() {
    const onFinalize = (evt) => { if (evt && evt.type === 'finalize') this.scheduleCheck(); };
    for (const surface of [this._api, this._api.image, this._api.music]) {
      if (surface && surface.onRuntimeEvent) surface.onRuntimeEvent(onFinalize);
    }
    this._win.addEventListener('luma-models-changed', () => this.scheduleCheck());
  }

  _bindVramPressure() {
    if (!this._api.onModelEvent) return;
    this._api.onModelEvent((evt) => {
      if (evt && evt.type === 'vram-pressure') this.onVramPressure(evt.payload);
    });
  }

  async _seedVram() {
    if (!this._api.getVramPressure) return;
    try {
      const r = await this._api.getVramPressure();
      const cards = r && r.success && r.state && Array.isArray(r.state.cards) ? r.state.cards : [];
      if (this._issues.seedVram(cards)) this._render();
    } catch (_) {}
  }

  _render() {
    if (this._dismissed) return;
    const issues = this._issues.all();
    if (!issues.length) { this._removeHost(); return; }
    const values = {
      title: issues.every((i) => i.live === 'vram') ? 'GPU memory is running low' : 'Setup problems found',
      rows: issues.map((issue, index) => PreflightRow.row(issue, index, this._rowState.get(PreflightRow.key(issue, index)))),
    };
    if (this._view) this._view.set(values);
    else this._mountView(values);
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _mountView(values) {
    this._view = new ResonantView({
      markup: PreflightBanner.MARKUP,
      templates: PreflightRow.TEMPLATES,
      state: { closeTitle: 'Hide until the tab reloads', ...values },
      handlers: {
        close: () => { this._dismissed = true; this._removeHost(); },
        action: (entry) => this._runAction(entry.id, this._view.state.rows.find((row) => row.key === entry.rowKey) || null),
        copy: (row) => this._copy(row),
      },
    }).mount(this._ensureHost());
  }

  _runAction(actionId, row) {
    if (!row) return;
    const issue = row.issue;
    const fix = issue.fix || {};
    const actions = {
      install: () => this._install(issue, row.key),
      open: () => this._reveal(fix, () => this._openSetupView(fix.view)),
      'open-settings': () => this._reveal(fix, () => this._openAppSettings(fix)),
      'dismiss-vram': () => this._dismissVram(issue),
      recheck: () => this._recheck(row.key),
    };
    if (actions[actionId]) actions[actionId]();
  }

  _setRowState(key, ui) {
    this._rowState.set(key, { ...(this._rowState.get(key) || {}), ...ui });
    this._render();
  }

  async _recheck(key) {
    this._setRowState(key, { busy: true });
    try { await this.check(); } finally { this._setRowState(key, { busy: false }); }
  }

  async _copy(row) {
    const key = row.key;
    if (!(await Clipboard.copyText(row.command))) return;
    this._setRowState(key, { copied: true });
    setTimeout(() => this._setRowState(key, { copied: false }), PreflightRow.COPIED_MS);
  }

  _ensureHost() {
    if (this._host) return this._host;
    this._host = this._doc.createElement('div');
    this._host.className = 'preflight-banner';
    this._host.setAttribute('role', 'alert');
    this._doc.body.appendChild(this._host);
    return this._host;
  }

  _removeHost() {
    if (!this._host) return;
    if (this._view) this._view.unmount();
    this._view = null;
    this._host.remove();
    this._host = null;
  }

  _dismissVram(issue) {
    this._issues.dismissVram(issue.card);
    this._render();
    if (this._api.dismissVramPressure) this._api.dismissVramPressure(issue.card).catch(() => {});
  }

  async _install(issue, key) {
    this._setRowState(key, { busy: true, progress: InstallProgress.next(null, { phase: 'Starting…', indeterminate: true }) });
    const onProgress = (update) => this._setRowState(key, { progress: InstallProgress.next((this._rowState.get(key) || {}).progress, update) });
    const result = await this._installer.run(issue, onProgress);
    if (result.ok) {
      this._rowState.delete(key);
      await this.check();
      return;
    }
    onProgress({ phase: `Failed: ${result.error}`, indeterminate: false, received: 0, total: 0 });
    this._setRowState(key, { busy: false });
  }

  _reveal(fix, openPage) {
    const palette = this._api.palette;
    if (!fix || !fix.settingId || !palette || typeof palette.reveal !== 'function') { openPage(); return; }
    Promise.resolve(palette.reveal(fix.settingId, fix.selector || null))
      .then((shown) => { if (!(shown && shown.success)) openPage(); })
      .catch(() => openPage());
  }

  _openAppSettings(fix) {
    if (typeof this._api.openAppSettings !== 'function') return;
    Promise.resolve(this._api.openAppSettings(fix.tab || 'general')).catch(() => {});
  }

  _openSetupView(view) {
    this._win.dispatchEvent(new this._win.CustomEvent('luma-switch-mode', { detail: 'setup' }));
    const buttons = [...this._doc.querySelectorAll('#pageNav button[data-view]')];
    const btn = buttons.find((b) => b.dataset.view === view) || buttons.find((b) => b.dataset.view === 'settings');
    if (btn) btn.click();
  }
}

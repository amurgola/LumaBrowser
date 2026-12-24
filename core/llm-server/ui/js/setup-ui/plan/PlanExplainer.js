import ResonantView from '../../resonant/ResonantView.js';
import GpuProcessPanel from './GpuProcessPanel.js';
import PlanExplainerState from './PlanExplainerState.js';
import UiParts from '../../templates/UiParts.js';

export default class PlanExplainer {
  static LOG_MAX_LINES = 400;

  static MARKUP = '<div class="card-head"><h2 class="card-title">How your model is running</h2>'
    + '<span class="luma-badge" id="planExplainerPill" res-style="pillClass" res="pillText"></span></div>'
    + '<div id="planExplainerBody">'
    + '<div class="plan-headline" res="headline"></div>'
    + '<div class="plan-decision" res-display="decision" res="decision"></div>'
    + '<div class="plan-error" res-display="errorTitle">'
    + '<div class="plan-error-title" res="errorTitle"></div>'
    + '<div class="plan-error-advice" res="errorAdvice"></div>'
    + '<div class="plan-error-shortfall" res-display="shortfall" res="shortfall"></div>'
    + '<div class="gpu-procs" id="planGpuProcs" res-scope res-display="gpuPanel"></div>'
    + '</div>'
    + '<details class="plan-notes-details"><summary>Why these choices</summary>'
    + '<ul class="plan-notes" res="notes" res-use="planNote" res-container></ul></details>'
    + '<details class="plan-log-details" res-attr="{ open: logOpen }" res-ontoggle="res.logToggled"><summary>Server log</summary>'
    + '<pre class="plan-log" id="planLogPre" res="logLines" res-use="planLogLine" res-container></pre></details>'
    + '<div class="plan-action-row">'
    + UiParts.button({
      label: 'Stop server', on: 'stop', tone: 'danger', small: true, id: 'planStopBtn', display: 'running',
      attrs: 'disabled: stopBusy',
    })
    + UiParts.button({
      labelVar: 'startLabel', on: 'start', tone: 'primary', small: true, id: 'planStartBtn',
      display: 'startShown', attrs: 'disabled: startBusyState || startBusy',
    })
    + '<span class="plan-note-muted" res-display="stopped">The server is stopped; these notes describe its last start.</span>'
    + '</div></div>';

  static TEMPLATES = {
    planNote: '<li res-prop="text"></li>',
    planLogLine: '<span res-attr="{ class: item.err ? \'plan-log-err\' : null }" res-prop="text"></span>',
  };

  static STATE = {
    shown: false, pillClass: 'accent', pillText: '…', headline: '', decision: '', errorTitle: '', errorAdvice: '',
    shortfall: '', gpuPanel: false, notes: [], logOpen: false, logLines: [], running: false, startShown: true,
    startBusyState: false, startBusy: false, startLabel: 'Start server', stopBusy: false, stopped: false,
  };

  constructor(ctx) {
    this._ctx = ctx;
    this._startError = null;
    this._lastState = null;
    this._logSequence = 0;
    this._view = null;
    this._gpuProcesses = new GpuProcessPanel(ctx);
  }

  async refresh() {
    const card = this._ctx.doc.getElementById('cardPlanExplainer');
    const api = this._ctx.api;
    if (!card || !api || !api.getServerStatus) return;
    let status = null;
    try { status = await api.getServerStatus(); } catch (_) { return; }
    const notes = status && status.plan && Array.isArray(status.plan.notes) ? status.plan.notes : [];
    if (notes.length === 0) { if (this._view) this._view.set({ shown: false }); return; }
    this._paint(card, status);
  }

  bindEvents() {
    const api = this._ctx.api;
    if (!api || !api.onServerEvent) return;
    api.onServerEvent((evt) => {
      if (!evt) return;
      if (evt.type === 'state-change') this.refresh();
      else if (evt.type === 'log') this.appendLog(evt.payload);
    });
  }

  appendLog(entry) {
    if (!this._view || !entry || !entry.line) return;
    const lines = this._view.state.logLines.concat([this._logLine(entry)]);
    this._view.set({ logLines: lines.slice(-PlanExplainer.LOG_MAX_LINES) });
    this._view.settled().then(() => this._scrollLogToEnd());
  }

  settled() {
    return this._view ? Promise.all([this._view.settled(), this._gpuProcesses.settled()]) : Promise.resolve();
  }

  _paint(card, status) {
    const view = this._ensureView(card);
    const opensLog = status.state === 'error' && this._lastState !== 'error';
    if (status.state !== 'idle') this._startError = null;
    this._lastState = status.state;
    const data = PlanExplainerState.from(status, this._startError);
    const gpuPanel = data.outOfMemory && this._gpuProcesses.available();
    view.set({
      ...data,
      gpuPanel,
      startLabel: data.startText,
      startBusy: false,
      stopBusy: false,
      logLines: (Array.isArray(status.logs) ? status.logs : []).map((entry) => this._logLine(entry)),
      logOpen: view.state.logOpen || opensLog,
    });
    if (gpuPanel) this._gpuProcesses.show(this._ctx.doc.getElementById('planGpuProcs'));
  }

  _ensureView(card) {
    if (this._view) return this._view;
    this._view = new ResonantView({
      markup: PlanExplainer.MARKUP,
      templates: PlanExplainer.TEMPLATES,
      state: { ...PlanExplainer.STATE },
      handlers: {
        start: () => this._start(),
        stop: () => this._stop(),
        logToggled: (_item, event) => { this._view.state.logOpen = !!event.target.open; },
      },
    }).mount(card);
    return this._view;
  }

  _logLine(entry) {
    this._logSequence += 1;
    return { key: 'l' + this._logSequence, text: entry.line + '\n', err: entry.stream === 'stderr' };
  }

  _scrollLogToEnd() {
    const pre = this._ctx.doc.getElementById('planLogPre');
    if (pre) pre.scrollTop = pre.scrollHeight;
  }

  async _start() {
    const api = this._ctx.api;
    if (!api.startServer) return;
    this._view.set({ startBusy: true, startLabel: 'Starting…' });
    this._startError = null;
    try {
      const res = await api.startServer();
      if (res && res.success === false) this._startError = res.error || 'Start failed.';
    } catch (e) { this._startError = (e && e.message) || 'Start failed.'; }
    this.refresh();
  }

  async _stop() {
    const api = this._ctx.api;
    if (!api.stopServer) return;
    this._view.set({ stopBusy: true });
    try { await api.stopServer(); } catch (_) {}
    this.refresh();
  }
}

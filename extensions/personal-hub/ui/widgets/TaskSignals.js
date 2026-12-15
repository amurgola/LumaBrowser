import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import WidgetDom from './WidgetDom.js';

export default class TaskSignals {
  static STYLE_ID = 'hub-signals-styles';
  static SEVERITY_WORDS = {
    ConfirmedOutage: 'confirmed outage', SuspectedOutage: 'suspected outage', Degraded: 'degraded',
    ImmediateRequest: 'immediate request', DeadlineRequest: 'deadline request', OpenRequest: 'open request',
    Question: 'question', Informational: 'informational', Spam: 'spam',
  };
  static LABEL_MAX = 70;
  static NONE = 'none';
  static LIST = 'list';
  static MERGED = 'merged';
  static ERROR = 'error';

  static CSS = `
.hub-signals { display: flex; flex-direction: column; gap: var(--space-2); }
.hub-signals .hub-section-label { margin-bottom: 0; }
.hub-signals-list { display: flex; flex-direction: column; }
.hub-signal { display: flex; flex-direction: column; gap: 2px; padding: var(--space-2) 0; border-top: 1px solid var(--hub-border); }
.hub-signal:first-child { border-top: 0; }
.hub-signal-head { display: flex; align-items: baseline; gap: var(--space-2); min-width: 0; color: var(--hub-dim); font-size: var(--text-xs); }
.hub-signal-head .hub-author { font-weight: var(--weight-medium); font-size: var(--text-sm); color: var(--hub-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hub-signal-line { color: var(--hub-text); overflow-wrap: anywhere; }
.hub-signal-why { color: var(--hub-dim); font-size: var(--text-sm); line-height: var(--leading); overflow-wrap: anywhere; }
.hub-signal-verdict { color: var(--hub-text); font-weight: var(--weight-medium); }
.hub-signal-actions { display: flex; margin-left: -6px; }
.hub-signal .hub-error, .hub-signals-merge .hub-error { padding: 0; }
.hub-signals-merge { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-2); padding-top: var(--space-2); border-top: 1px solid var(--hub-border);
  color: var(--hub-dim); font-size: var(--text-sm); }
.hub-signals-merge .hub-merge { flex: 1 1 200px; }
.hub-signals-merge .hub-error { flex-basis: 100%; }
.hub-signals-done { color: var(--hub-dim); font-size: var(--text-sm); }
`;

  static MARKUP = '<section class="hub-signals" res-display="mode !== \'none\'">'
    + '<h4 class="hub-section-label" res-display="mode === \'list\' || mode === \'merged\'">Signals about this problem</h4>'
    + '<div class="hub-signals-list" res="signals" res-use="signal" res-container res-display="mode === \'list\'"></div>'
    + '<div class="hub-signals-merge" res-display="mode === \'list\' && mergeOptions.length > 0"><span>Same problem as</span>'
    + '<select class="hub-merge" aria-label="Open problem to attach this one to" res="merge.target" res-options="mergeOptions"></select>'
    + '<button type="button" class="hub-btn" res-attr="{ disabled: merge.busy }" res-onclick="res.merge">Attach to it</button>'
    + '<div class="hub-error" role="alert" res="merge.error"></div></div>'
    + '<div class="hub-signals-done" role="status" res="doneText" res-display="mode === \'merged\'"></div>'
    + '<div class="hub-error" role="alert" res="error" res-display="mode === \'error\'"></div>'
    + '</section>';

  static SIGNAL = '<div class="hub-signal" res-attr="{ \'data-item-id\': item.itemId }">'
    + '<div class="hub-signal-head"><span class="hub-author" res-prop="from"></span><span res-prop="kind" res-display="kind"></span>'
    + '<span res-prop="when" res-attr="{ title: item.whenTitle }"></span></div>'
    + '<div class="hub-signal-line" res-prop="line" res-display="line"></div>'
    + '<div class="hub-signal-why"><span class="hub-signal-verdict" res-prop="verdict"></span><span res-prop="reasonText"></span></div>'
    + '<div class="hub-signal-actions" res-display="splittable"><button type="button" class="hub-row-action" '
    + 'title="Move this into a problem of its own; items like it will not be attached here again" '
    + 'res-attr="{ disabled: item.splitting }" res-onclick="res.split">Not the same problem</button></div>'
    + '<div class="hub-error" role="alert" res-prop="error"></div></div>';

  constructor(root, host, { now = () => Date.now() } = {}) {
    this._root = root;
    this._host = host;
    this._now = now;
    this._view = null;
    this._incident = null;
  }

  static ensureStyles(doc = document) {
    if (!doc || doc.getElementById(TaskSignals.STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = TaskSignals.STYLE_ID;
    style.textContent = TaskSignals.CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }

  async render(taskId) {
    TaskSignals.ensureStyles(this._root.ownerDocument);
    this._taskId = taskId;
    this._ensureView();
    try {
      this._show(await this._call('TaskSignalsService.forTask', [taskId]));
    } catch (err) {
      this._view.set({ mode: TaskSignals.ERROR, error: TaskSignals._message(err) });
    }
    await this._view.settled();
  }

  static verdict(signal) {
    if (signal.opened) return 'Opened this problem.';
    if (!signal.changedPicture) return 'Urgency unchanged.';
    const before = TaskSignals.SEVERITY_WORDS[signal.severityBefore];
    const after = TaskSignals.SEVERITY_WORDS[signal.severityAfter];
    if (before && after && before !== after) return `Urgency raised from ${before} to ${after}.`;
    return after ? `Urgency raised to ${after}.` : 'Urgency raised.';
  }

  _ensureView() {
    if (this._view) return;
    this._view = new ResonantView({
      markup: TaskSignals.MARKUP,
      templates: { signal: TaskSignals.SIGNAL },
      state: { mode: TaskSignals.NONE, signals: [], mergeOptions: [], merge: { target: '', busy: false, error: '' }, doneText: '', error: '' },
      handlers: { split: (row) => this._split(row), merge: () => this._merge() },
    }).mount(this._root);
  }

  _show(found) {
    this._incident = found && found.incident ? found : null;
    if (!this._incident) {
      this._view.set({ mode: TaskSignals.NONE, signals: [] });
      return;
    }
    const splittable = found.signals.length > 1;
    const targets = found.mergeTargets || [];
    this._view.set({
      mode: TaskSignals.LIST,
      signals: found.signals.map((signal) => this._signalRow(signal, splittable)),
      mergeOptions: targets.map((target) => ({ value: target.incidentId, label: TaskSignals._clip(target.label) })),
      merge: { target: targets.length ? targets[0].incidentId : '', busy: false, error: '' },
    });
  }

  _signalRow(signal, splittable) {
    return {
      key: signal.itemId,
      itemId: signal.itemId,
      from: signal.from,
      kind: signal.kind || '',
      when: WidgetDom.relativeTime(signal.at, this._now()),
      whenTitle: signal.at ? new Date(signal.at).toLocaleString() : '',
      line: signal.line || '',
      verdict: TaskSignals.verdict(signal),
      reasonText: signal.reason && !signal.opened ? ` ${signal.reason}` : '',
      splittable,
      splitting: false,
      error: '',
    };
  }

  async _split(row) {
    row.splitting = true;
    try {
      await this._call('Correlator.split', [{ itemId: row.itemId }]);
      await this.render(this._taskId);
    } catch (err) {
      row.splitting = false;
      row.error = TaskSignals._message(err);
    }
  }

  async _merge() {
    const merge = this._view.state.merge;
    const target = this._incident.mergeTargets.find((entry) => entry.incidentId === merge.target);
    merge.busy = true;
    try {
      await this._call('Correlator.merge', [{ intoIncidentId: merge.target, fromIncidentId: this._incident.incident.id }]);
      this._view.set({
        mode: TaskSignals.MERGED,
        doneText: `Attached to "${TaskSignals._clip(target ? target.label : 'the other problem')}". Its signals carry on there, and this task is closed.`,
      });
    } catch (err) {
      merge.busy = false;
      merge.error = TaskSignals._message(err);
    }
  }

  _call(method, args) {
    return this._host.call('assistant', method, args);
  }

  static _clip(text) {
    const line = String(text || '').replace(/\s+/g, ' ').trim();
    return line.length > TaskSignals.LABEL_MAX ? `${line.slice(0, TaskSignals.LABEL_MAX - 3).trimEnd()}...` : line;
  }

  static _message(err) {
    return String((err && err.message) || err || 'Something went wrong.');
  }
}

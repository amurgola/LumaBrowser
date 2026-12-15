import RunTimeText from '../common/RunTimeText.js';
import ScheduledTaskView from './ScheduledTaskView.js';
import TaskButtonAction from './TaskButtonAction.js';
import TaskTemplates from './TaskTemplates.js';
import TriggerText from './TriggerText.js';

export default class TriggerSections {
  static MARKUP = '<div style="display:contents" res="trigMemory" res-use="trigMemoryBox" res-container></div>'
    + '<div class="cm-sched-runs-head" res="trigVersionsHead" res-display="trigVersionsHead"></div>'
    + '<div style="display:contents" res="trigVersions" res-use="runRow" res-container></div>'
    + '<div class="cm-sched-runs-head" res="trigRunsHead"></div>'
    + '<div style="display:contents" res="trigRuns" res-use="runRow" res-empty="trigNoRuns" res-container></div>'
    + '<div class="cm-sched-runs-head">Deliveries<span res-display="trigDeliveryCounts"> '
    + '<span class="cm-deliv-counts" res="trigDeliveryCounts"></span></span></div>'
    + '<div style="display:contents" res="trigDeliveries" res-use="runRow" res-empty="trigNoDeliveries" res-container></div>';

  static MEMORY = '<div style="display:contents">'
    + '<div class="cm-sched-runs-head" res-prop="head"></div>'
    + '<div class="cm-run cm-mem">'
    + '<pre class="cm-run-event" res-prop="text" res-display="text"></pre>'
    + '<div class="cm-run-pending" res-prop="saved" res-display="text"></div>'
    + '<div class="cm-empty" res-display="!text">No notes saved yet. Each run may save what is worth remembering.</div>'
    + '<div class="cm-run-tools" res-prop="clear" res-use="taskButton" res-display="text"></div>'
    + '</div></div>';

  static TEMPLATES = {
    trigMemoryBox: TriggerSections.MEMORY,
    trigNoRuns: '<div class="cm-empty">No runs yet</div>',
    trigNoDeliveries: '<div class="cm-empty">Nothing has arrived yet</div>',
  };

  constructor(ctx) {
    this._ctx = ctx;
  }

  state(data) {
    const { t } = data;
    return {
      trigMemory: (t.source || {}).memory || t.memory ? [TriggerSections._memoryBox(t)] : [],
      trigVersionsHead: data.versions.length > 1 ? 'Instruction versions (' + data.versions.length + ')' : '',
      trigVersions: data.versions.length > 1 ? data.versions.map((v) => TriggerSections._versionRow(v)) : [],
      trigRunsHead: 'Runs (' + data.runs.length + ')',
      trigRuns: data.runs.map((r, index) => TriggerSections._runRow(r, index === 0)),
      trigDeliveryCounts: TriggerSections._counts(data.deliveryCounts),
      trigDeliveries: data.deliveries.map((d, index) => TriggerSections._deliveryRow(d, index)),
    };
  }

  press(button, t, host) {
    const api = this._ctx.api;
    if (button.act === 'clear-memory') {
      TaskButtonAction.run(button, () => api.triggers.clearMemory(t.id), { fallback: 'could not clear', onSuccess: this._reopen(t) });
    } else if (button.act === 'restore') {
      TaskButtonAction.run(button, () => api.triggers.rollback(t.id, button.version), { fallback: 'could not restore', restore: true, onSuccess: this._reopen(t) });
    } else if (button.act === 'replay') {
      TaskButtonAction.run(button, () => api.triggers.replay(button.runId), { fallback: 'could not start', restore: true });
    } else if (button.act === 'open-run') {
      TriggerSections._showRun(host, button.runId);
    } else {
      return false;
    }
    return true;
  }

  _reopen(t) {
    return async () => {
      await this._ctx.convList.refresh();
      this._ctx.triggers.open(t.id);
    };
  }

  static _showRun(host, runId) {
    const target = host && host.querySelector('.cm-run[data-run-id="' + runId + '"]');
    if (!target) return;
    target.open = true;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  static _memoryBox(t) {
    return {
      key: 'memory',
      head: 'Memory' + ((t.source || {}).memory ? '' : ' (off, notes kept)'),
      text: t.memory || '',
      saved: t.memory ? 'notes saved ' + RunTimeText.when(t.memoryAt) : '',
      clear: [TaskTemplates.button('clear-memory', 'x', 'Clear memory')],
    };
  }

  static _versionRow(v) {
    const a = v.action || {};
    const parts = [];
    if (v.note) parts.push(TaskTemplates.line('cm-run-pending', v.note));
    parts.push(TaskTemplates.line('cm-run-pending', (a.mode || 'agent') + ' mode'
      + (a.expect ? ' · result must have: ' + Object.keys(a.expect).join(', ') : '') + (a.artifactRootId ? ' · feeds an artifact' : '')));
    parts.push(TaskTemplates.line('cm-sched-prompt-body', a.prompt || ''));
    if (!v.current) {
      parts.push(TaskTemplates.tools([TaskTemplates.button('restore', 'play', 'Restore v' + v.n + (v.tested ? ' (tested)' : ''), { version: v.n })]));
    }
    return {
      key: 'v' + v.n, extraClass: 'cm-ver', open: false, runId: null, version: String(v.n),
      dot: v.current ? 'ok' : (v.tested ? 'warn' : 'running'),
      when: 'v' + v.n + ' · ' + RunTimeText.when(v.at),
      kinds: [{ key: 'origin', text: v.origin === 'chat' ? 'from chat' : (v.origin || ''), title: '' }],
      what: String(a.prompt || '').replace(/\s+/g, ' ').slice(0, 70),
      dur: '', status: v.current ? 'live' : (v.tested ? 'tested' : 'untested'),
      parts: ScheduledTaskView.keyed(parts),
    };
  }

  static _runRow(r, open) {
    const kinds = [];
    if (r.kind && r.kind !== 'event') kinds.push({ key: 'kind', text: r.kind, title: '' });
    if (r.attempt > 1) kinds.push({ key: 'retry', text: 'retry ' + r.attempt, title: 'retry of ' + (r.retryOf || '') });
    const before = r.event != null ? [{ kind: 'event', text: TriggerText.prettyEvent(r.event) }] : [];
    const after = r.event != null && r.status !== 'running'
      ? [TaskTemplates.tools([TaskTemplates.button('replay', 'play', 'Replay this event', { runId: r.id })])] : [];
    return ScheduledTaskView.runRow(r, kinds, { before, after, runId: r.id, open });
  }

  static _deliveryRow(d, index) {
    const dot = TriggerText.deliveryDot(d.outcome);
    const parts = [];
    if (d.detail) parts.push(TaskTemplates.line(dot === 'error' ? 'cm-run-error' : 'cm-run-pending', d.detail));
    if (d.remote) parts.push(TaskTemplates.line('cm-run-pending', 'from ' + d.remote));
    if (d.event) parts.push({ kind: 'pre', text: TriggerText.prettyEvent(d.event) });
    if (d.runId) parts.push(TaskTemplates.tools([TaskTemplates.button('open-run', 'doc', 'Open run', { runId: d.runId })]));
    return {
      key: d.id || 'd' + index, extraClass: 'cm-deliv', open: false, runId: null, version: null, dot,
      when: RunTimeText.when(d.at),
      kinds: [{ key: 'source', text: d.source || '', title: '' }],
      what: String(TriggerSections._what(d.event || {})).slice(0, 60),
      dur: '', status: TriggerText.deliveryLabel(d.outcome),
      parts: ScheduledTaskView.keyed(parts),
    };
  }

  static _counts(counts) {
    return Object.entries(counts || {})
      .sort((a, b) => b[1] - a[1])
      .map(([k, n]) => TriggerText.deliveryLabel(k) + ' ' + n)
      .join(' · ');
  }

  static _what(ev) {
    if (ev.name) return ev.name;
    if (ev.bodyKeys) return '{' + ev.bodyKeys.slice(0, 4).join(', ') + (ev.bodyKeys.length > 4 ? ', …' : '') + '}';
    return ev.url || ev.bodyPreview || '';
  }
}

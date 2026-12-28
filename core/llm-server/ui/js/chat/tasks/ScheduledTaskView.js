import RunTimeText from '../common/RunTimeText.js';
import Dom from '../../dom/Dom.js';
import MarkdownRenderer from '../../markdown/MarkdownRenderer.js';
import ResonantView from '../../resonant/ResonantView.js';
import TaskButtonAction from './TaskButtonAction.js';
import TaskTemplates from './TaskTemplates.js';

export default class ScheduledTaskView {
  static MARKUP = '<div class="cm-sched-head">'
    + '<div class="cm-sched-facts" res="taskFacts" res-use="taskFact" res-container></div>'
    + '<details class="cm-sched-prompt"><summary>Task instructions</summary><div class="cm-sched-prompt-body" res="taskPrompt"></div></details>'
    + '<div class="cm-sched-actions" res="taskActions" res-use="taskButton" res-container></div>'
    + '</div>'
    + '<div class="cm-sched-runs-head" res="taskRunsHead"></div>'
    + '<div style="display:contents" res="taskRuns" res-use="runRow" res-empty="noRuns" res-container></div>';

  static NO_RUNS = '<div class="cm-empty">No runs yet</div>';

  constructor(ctx) {
    this._ctx = ctx;
    this._view = null;
  }

  async open(taskId) {
    const ctx = this._ctx;
    const { api, state } = ctx;
    if (!api.schedTasks) return;
    ScheduledTaskView.enterRunsView(ctx);
    state.activeTaskId = taskId;
    const task = await ScheduledTaskView._fetch(() => api.schedTasks.get(taskId), 'task');
    if (!task) {
      state.activeTaskId = null;
      ctx.landing.render();
      ctx.convList.render(state.conversations);
      return;
    }
    const runs = (await ScheduledTaskView._fetch(() => api.schedTasks.runs(taskId, { limit: 100 }), 'runs')) || [];
    this._render(task, runs);
    ctx.convList.render(state.conversations);
    ctx.codeSurface.report();
  }

  static enterRunsView(ctx, leaveMode) {
    ctx.popovers.closeAll();
    ctx.panel.close();
    ctx.liveArtifacts.dispose();
    ctx.theme.clear();
    if (leaveMode) ctx.launcher.leaveActive();
    else ctx.emptyDiscard.onLeave();
    ctx.state.activeId = null;
    ctx.state.activeTaskId = null;
    ctx.state.activeTriggerId = null;
    ctx.state.messages = [];
  }

  static runRow(r, kinds, { before = [], after = [], runId = null, open = false } = {}) {
    const status = r.status || 'running';
    const parts = [...before];
    if (r.error) parts.push(TaskTemplates.line('cm-run-error', r.error));
    parts.push(...ScheduledTaskView._response(r));
    parts.push(...after);
    return {
      key: r.id, extraClass: '', open, runId, version: null, dot: status,
      when: RunTimeText.when(r.startedAt), kinds, what: '', dur: RunTimeText.duration(r.startedAt, r.completedAt) || '', status,
      parts: ScheduledTaskView.keyed(parts),
    };
  }

  static keyed(parts) {
    return parts.map((part, index) => ({ key: `${index}:${part.kind}`, ...part }));
  }

  static _response(r) {
    if (r.response) return [{ kind: 'html', html: MarkdownRenderer.render(r.response) }];
    if (r.status === 'running') return [TaskTemplates.line('cm-run-pending', 'Running…')];
    return r.error ? [] : [TaskTemplates.line('cm-run-pending', 'No response recorded')];
  }

  static async _fetch(call, key) {
    try {
      const r = await call();
      return (r && r.success && r[key]) || null;
    } catch (_) {
      return null;
    }
  }

  _render(task, runs) {
    const { els } = this._ctx;
    this._ctx.main.showStaticView(task.title);
    const host = Dom.el('div', 'cm-sched-view');
    this._view = new ResonantView({
      markup: ScheduledTaskView.MARKUP,
      templates: { ...TaskTemplates.TEMPLATES, noRuns: ScheduledTaskView.NO_RUNS },
      transforms: TaskTemplates.TRANSFORMS,
      state: {
        taskFacts: ScheduledTaskView._facts(task),
        taskPrompt: task.prompt || '',
        taskActions: ScheduledTaskView._actions(task),
        taskRunsHead: 'Runs (' + runs.length + ')',
        taskRuns: runs.map((r, index) => ScheduledTaskView.runRow(r, ScheduledTaskView._kinds(r), { open: index === 0 })),
      },
      handlers: { press: (button) => this._press(button, task) },
    }).mount(host).flush();
    els.scroll.appendChild(host);
    els.scroll.scrollTop = 0;
  }

  static _facts(task) {
    const facts = [
      { key: 'every', icon: 'clock', text: RunTimeText.every(task.intervalMs), off: false },
      { key: 'next', icon: '', text: task.enabled && task.nextRunAt ? 'Next run ' + RunTimeText.when(task.nextRunAt) : 'Paused', off: !task.enabled },
    ];
    if (task.lastStatus) facts.push({ key: 'last', icon: '', text: 'Last run: ' + task.lastStatus, off: false });
    return facts;
  }

  static _actions(task) {
    return [
      TaskTemplates.button('run', 'play', 'Run now'),
      task.enabled ? TaskTemplates.button('toggle', 'pause', 'Pause') : TaskTemplates.button('toggle', 'play', 'Resume'),
      TaskTemplates.button('edit', 'edit', 'Edit in chat'),
    ];
  }

  static _kinds(r) {
    return r.kind && r.kind !== 'scheduled' ? [{ key: 'kind', text: r.kind, title: '' }] : [];
  }

  _press(button, task) {
    const { api } = this._ctx;
    if (button.act === 'run') {
      TaskButtonAction.run(button, () => api.schedTasks.runNow(task.id), { fallback: 'could not start', restore: true });
    } else if (button.act === 'toggle') {
      this._toggle(task);
    } else if (button.act === 'edit') {
      this._ctx.conversation.open(task.conversationId);
    }
  }

  async _toggle(task) {
    try { await this._ctx.api.schedTasks.update(task.id, { enabled: !task.enabled }); } catch (_) {}
    await this._ctx.convList.refresh();
    this.open(task.id);
  }
}

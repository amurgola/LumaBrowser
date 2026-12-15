import ChatIcons from '../ChatIcons.js';
import ArtifactChips from './ArtifactChips.js';
import TurnData from './TurnData.js';
import TurnView from './TurnView.js';

export default class TaskNoticeView {
  static PROVIDER = 'background-task';
  static STATE_WORDS = { done: 'finished', failed: 'failed', canceled: 'stopped' };
  static NOUNS = { image: 'image', video: 'video', audio: 'audio clip' };

  static HOST = '<div class="cm-turn task-notice" res-style="continues ? \'is-continuation\' : \'\'" '
    + 'res-attr="{ \'data-msg-id\': msgId || null }"></div>';

  static MARKUP = '<details class="cm-task-notice"><summary>'
    + '<span class="cm-task-notice-head" res-style="failed ? \'is-failed\' : \'\'" res="headline"></span>'
    + `<span class="cm-task-notice-detail" res="detail"></span><span class="cm-task-notice-chevron">${ChatIcons.chevron}</span></summary>`
    + '<div class="cm-task-notice-body"><div style="display:contents" res="taskRows" res-use="taskNoticeRow" res-container></div>'
    + '<div class="cm-task-notice-label">What the model was told</div><pre class="cm-task-notice-text" res="told"></pre></div></details>'
    + ArtifactChips.MARKUP
    + '<button type="button" class="cm-task-notice-back" title="Show them in the conversation" res-display="backLabel" res="backLabel" '
    + 'res-onclick="res.revealShown"></button>';

  static ROW = '<div class="cm-task-notice-row"><span class="cm-task-notice-title" res-prop="title"></span>'
    + '<span class="cm-task-notice-state" res-prop="outcome"></span></div>';

  static TEMPLATES = { ...ArtifactChips.TEMPLATES, taskNoticeRow: TaskNoticeView.ROW };

  constructor(ctx) {
    this._ctx = ctx;
  }

  static isNotice(m) {
    return !!m && m.role === 'user' && m.provider === TaskNoticeView.PROVIDER;
  }

  render(m) {
    const ctx = this._ctx;
    const turn = new TurnView({
      message: m,
      host: TaskNoticeView.HOST,
      markup: TaskNoticeView.MARKUP,
      templates: TaskNoticeView.TEMPLATES,
      model: (message, view) => this._model(message, view),
      handlers: () => ({
        ...ctx.artifactChips.handlers(m),
        revealShown: () => ctx.main.revealMessage(this._holderOf(m, TaskNoticeView.shownEarlier(m))),
      }),
      afterDraw: (view) => ctx.artifactChips.place(view, m),
    });
    turn.onMediaLoaded = () => turn.set(ctx.artifactChips.model(m, turn));
    turn.draw();
    return turn.element;
  }

  _model(m, turn) {
    const tasks = TaskNoticeView.tasks(m);
    const continues = this._continuesReply(m);
    const shown = TaskNoticeView.shownEarlier(m);
    return {
      msgId: m.id || null,
      continues,
      failed: tasks.some((task) => task.state === 'failed'),
      headline: TaskNoticeView.headline(tasks),
      detail: TaskNoticeView.detail(tasks),
      taskRows: tasks.map((task, index) => ({
        key: index + ':' + task.title,
        title: task.title,
        outcome: [TaskNoticeView.STATE_WORDS[task.state] || task.state, TaskNoticeView.duration(task.durationMs)].filter(Boolean).join(' · '),
      })),
      told: m.content || '',
      ...this._ctx.artifactChips.model(m, turn),
      backLabel: !continues && shown.length ? TaskNoticeView.shownLabel(shown) : '',
    };
  }

  _holderOf(m, shown) {
    const ids = new Set(shown.map((artifact) => artifact.id));
    const { messages } = this._ctx.state;
    const before = messages.slice(0, Math.max(0, messages.indexOf(m))).reverse();
    const holder = before.find((message) => TurnData.artifacts(message).some((artifact) => artifact && ids.has(artifact.id)));
    return holder ? holder.id : (m.toolCalls && m.toolCalls.startedBy) || null;
  }

  static shownEarlier(m) {
    const list = m && m.toolCalls && Array.isArray(m.toolCalls.artifactsShown) ? m.toolCalls.artifactsShown : [];
    return list.filter((artifact) => artifact && artifact.id);
  }

  static shownLabel(shown) {
    const types = [...new Set(shown.map((artifact) => artifact.type))];
    const noun = (types.length === 1 && TaskNoticeView.NOUNS[types[0]]) || 'result';
    return `${shown.length} ${noun}${shown.length === 1 ? '' : 's'} shown earlier`;
  }

  _continuesReply(m) {
    const { messages } = this._ctx.state;
    const before = messages[messages.indexOf(m) - 1];
    const startedBy = m.toolCalls && m.toolCalls.startedBy;
    return !!(startedBy && before && before.role === 'assistant' && before.id === startedBy);
  }

  static tasks(m) {
    const list = m && m.toolCalls && Array.isArray(m.toolCalls.backgroundTasks) ? m.toolCalls.backgroundTasks : [];
    return list.filter((task) => task && typeof task.title === 'string');
  }

  static headline(tasks) {
    if (tasks.length !== 1) return `${tasks.length || ''} background tasks ended`.trim();
    return `Background task ${TaskNoticeView.STATE_WORDS[tasks[0].state] || 'ended'}`;
  }

  static detail(tasks) {
    if (tasks.length === 1) return [tasks[0].title, TaskNoticeView.duration(tasks[0].durationMs)].filter(Boolean).join(' · ');
    const counts = Object.entries(TaskNoticeView.STATE_WORDS)
      .map(([state, word]) => [tasks.filter((task) => task.state === state).length, word])
      .filter(([count]) => count > 0);
    return counts.map(([count, word]) => `${count} ${word}`).join(', ');
  }

  static duration(ms) {
    if (!Number.isFinite(Number(ms)) || ms == null) return '';
    const seconds = Math.max(0, Math.round(Number(ms) / 1000));
    if (seconds < 60) return `${seconds} s`;
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const rest = minutes % 60;
    return `${Math.floor(minutes / 60)} h ${rest < 10 ? '0' : ''}${rest} min`;
  }
}

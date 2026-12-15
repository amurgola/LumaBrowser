import ResonantView from '../../../../llm-server/ui/js/resonant/ResonantView.js';
import MarkdownRenderer from '../../../../llm-server/ui/js/markdown/MarkdownRenderer.js';

export default class TaskHistory {
  static RUN_LIMIT = 30;
  static TRANSCRIPT_UNAVAILABLE = 'Transcript unavailable.';

  static RUNS = '<div class="db-modal-list" res="runs" res-use="dbRunRow" res-empty="dbNoRuns" res-container></div>';

  static RUN_ROW = '<div class="db-run-row">'
    + '<span class="db-run-dot" res-style="dot"></span>'
    + '<div class="db-run-main"><b res-prop="heading"></b><span class="db-muted" res-prop="detail"></span></div>'
    + '<button class="db-ghost r-view" type="button" res-display="hasTranscript" res-onclick="res.transcript">Transcript</button>'
    + '</div>';

  static TRANSCRIPT = '<p class="db-muted" res-display="error" res="error"></p>'
    + '<div class="db-modal-list" res="messages" res-use="dbMessage" res-container></div>';

  static MESSAGE = '<div class="db-msg" res-style="roleClass"><b res-prop="label"></b>'
    + '<div class="db-msg-body" res-prop="html" res-html></div></div>';

  constructor(api, modal) {
    this._api = api;
    this._modal = modal;
  }

  async open(task) {
    const runs = await this._runs(task.id);
    const view = new ResonantView({
      markup: TaskHistory.RUNS,
      templates: { dbRunRow: TaskHistory.RUN_ROW, dbNoRuns: '<p class="db-muted">No runs yet.</p>' },
      state: { runs: runs.map((run, index) => TaskHistory._runRow(run, index)) },
      handlers: { transcript: (row) => this.openTranscript(row.run, task) },
    });
    this._modal.open('Run history: ' + task.title, view);
  }

  async openTranscript(run, task) {
    const { messages, error } = await this._transcript(run.id);
    const view = new ResonantView({
      markup: TaskHistory.TRANSCRIPT,
      templates: { dbMessage: TaskHistory.MESSAGE },
      state: { error, messages: messages.map((message, index) => TaskHistory._messageRow(message, index)) },
    });
    this._modal.open('Run transcript: ' + task.title, view);
  }

  async _runs(taskId) {
    try {
      const r = await this._api.tasks.runs(taskId, { limit: TaskHistory.RUN_LIMIT });
      if (r && r.success) return r.runs || [];
    } catch (_) {}
    return [];
  }

  async _transcript(runId) {
    try {
      const r = await this._api.tasks.runTranscript(runId);
      if (r && r.success) return { messages: r.messages || [], error: '' };
      return { messages: [], error: (r && r.error) || TaskHistory.TRANSCRIPT_UNAVAILABLE };
    } catch (_) {
      return { messages: [], error: '' };
    }
  }

  static _runRow(run, index) {
    return {
      key: run.id || 'run' + index,
      run,
      dot: TaskHistory._dotClass(run.status),
      heading: (run.startedAt || '').replace('T', ' ').slice(0, 16) + ' · ' + (run.status || ''),
      detail: run.summary || run.error || '',
      hasTranscript: !!run.conversationId,
    };
  }

  static _messageRow(message, index) {
    return {
      key: 'm' + index,
      roleClass: 'db-msg-' + message.role,
      label: message.role === 'user' ? 'Task prompt' : 'Agent',
      html: MarkdownRenderer.render(message.content || ''),
    };
  }

  static _dotClass(status) {
    if (status === 'ok') return 'ok';
    return status === 'running' ? 'run' : 'err';
  }
}

import Clipboard from '../../../core/llm-server/ui/js/dom/Clipboard.js';
import TimeText from '../../ui-kit/ui/TimeText.js';
import RunDuration from './RunDuration.js';
import RunLogMarkdown from './RunLogMarkdown.js';

export default class TaskRunList {
  static PAGE_SIZE = 5;

  static PREVIEW_CHARS = 160;

  static COPY_RESET_MS = 1500;

  constructor(invoke, onChange) {
    this._invoke = invoke;
    this._onChange = onChange;
    this._pages = new Map();
    this._loaded = new Map();
    this._expandedRuns = new Set();
    this._copyLabels = new Map();
  }

  handlers() {
    return {
      newerRuns: (task) => this._turnPage(task.id, -1),
      olderRuns: (task) => this._turnPage(task.id, 1),
      toggleRunFull: (run, event) => this._toggleFull(run, event),
      copyLog: (run) => this._copyRunLog(run.id),
    };
  }

  resetPage(taskId) {
    this._pages.set(taskId, 0);
  }

  async load(taskId) {
    const page = this._pages.get(taskId) ?? 0;
    try {
      const runs = await this._invoke('getTaskRuns', taskId, TaskRunList.PAGE_SIZE + 1, page * TaskRunList.PAGE_SIZE);
      this._loaded.set(taskId, { page, runs });
    } catch (err) {
      this._loaded.set(taskId, { page, runs: null });
    }
    this._onChange();
  }

  fields(taskId) {
    const loaded = this._loaded.get(taskId);
    if (!loaded) return TaskRunList._fields('loading', [], 0, false);
    if (!loaded.runs) return TaskRunList._fields('error', [], 0, false);
    const hasOlder = loaded.runs.length > TaskRunList.PAGE_SIZE;
    const pageRuns = hasOlder ? loaded.runs.slice(0, TaskRunList.PAGE_SIZE) : loaded.runs;
    if (pageRuns.length === 0 && loaded.page === 0) return TaskRunList._fields('empty', [], 0, false);
    return TaskRunList._fields('list', pageRuns.map((run) => this._runRow(run)), loaded.page, hasOlder);
  }

  static _fields(runsState, runs, page, hasOlder) {
    const offset = page * TaskRunList.PAGE_SIZE;
    return {
      runsState,
      runs,
      rangeText: runs.length ? `${offset + 1} to ${offset + runs.length}` : '',
      hasNewer: page > 0,
      hasOlder,
    };
  }

  static _badgeFor(status) {
    if (status === 'completed') return 'ok';
    if (status === 'error') return 'bad';
    return status === 'running' ? 'warn' : 'muted';
  }

  _runRow(run) {
    const response = run.response || '';
    const error = run.error || '';
    const expandable = response.length > TaskRunList.PREVIEW_CHARS;
    const preview = run.status === 'error' && error ? error : response.substring(0, TaskRunList.PREVIEW_CHARS);
    const copyLabel = this._copyLabels.get(run.id);
    return {
      key: String(run.id),
      id: run.id,
      status: String(run.status || ''),
      badge: TaskRunList._badgeFor(run.status),
      time: TimeText.formatTime(run.started_at),
      duration: run.completed_at ? RunDuration.between(run.started_at, run.completed_at) : '',
      webhookSent: !!run.webhook_sent,
      expandable,
      fullShown: expandable && this._expandedRuns.has(run.id),
      previewText: preview + (expandable ? '...' : ''),
      response,
      copyLabel: copyLabel || 'Copy log',
      copyBusy: !!copyLabel,
    };
  }

  _turnPage(taskId, step) {
    const current = this._pages.get(taskId) ?? 0;
    if (current + step < 0) return;
    this._pages.set(taskId, current + step);
    this.load(taskId);
  }

  _toggleFull(run, event) {
    if (!run.expandable || (event && event.target.closest && event.target.closest('.tt-copy-log-btn'))) return;
    if (this._expandedRuns.has(run.id)) this._expandedRuns.delete(run.id);
    else this._expandedRuns.add(run.id);
    this._onChange();
  }

  async _copyRunLog(runId) {
    this._setCopyLabel(runId, 'Copying');
    try {
      const data = await this._invoke('getRunLog', runId);
      if (!data) return this._showCopyResult(runId, 'No data');
      await TaskRunList._copy(RunLogMarkdown.format(data));
      this._showCopyResult(runId, 'Copied');
    } catch (err) {
      console.error('timed-tasks: copy log failed:', err);
      this._showCopyResult(runId, 'Failed');
    }
  }

  _showCopyResult(runId, text) {
    this._setCopyLabel(runId, text);
    setTimeout(() => this._setCopyLabel(runId, null), TaskRunList.COPY_RESET_MS);
  }

  _setCopyLabel(runId, text) {
    if (text) this._copyLabels.set(runId, text);
    else this._copyLabels.delete(runId);
    this._onChange();
  }

  static _copy(text) {
    if (window.electronAPI?.copyToClipboard) return window.electronAPI.copyToClipboard(text);
    return Clipboard.copyText(text);
  }
}

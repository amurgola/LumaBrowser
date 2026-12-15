import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import TimeText from '../../ui-kit/ui/TimeText.js';

export default class MonitorHistoryTemplates {
  static DIFF_LINE = '<div class="pcd-diff-line" res-prop="text" res-style="tone"></div>';

  static CHANGED = '<div class="pcd-history-entry">'
    + '<div class="pcd-history-row">'
    + UiParts.dot("'ok'")
    + '<span class="pcd-history-status">Changed</span>'
    + '<span class="pcd-history-time" res-prop="time"></span>'
    + '<span class="pcd-history-len" res-prop="lengthText"></span>'
    + '</div>'
    + '<div class="pcd-history-diff" res-display="hasDiff">'
    + '<div class="pcd-diff-stats" res-prop="stats" res-display="stats"></div>'
    + '<div res-prop="lines" res-use="pcdDiffLine"></div>'
    + '</div>'
    + '</div>';

  static NO_CHANGE_RUN = '<div class="pcd-history-entry pcd-history-entry--quiet">'
    + '<div class="pcd-history-row">'
    + UiParts.dot('')
    + '<span class="pcd-history-status" res-prop="status"></span>'
    + '<span class="pcd-history-time" res-prop="time"></span>'
    + '</div>'
    + '</div>';

  static TEMPLATES = {
    pcdHistory: MonitorHistoryTemplates.CHANGED,
    'pcdHistory:run': MonitorHistoryTemplates.NO_CHANGE_RUN,
    pcdDiffLine: MonitorHistoryTemplates.DIFF_LINE,
  };

  static collapseNoChangeRuns(items) {
    const out = [];
    let run = null;
    for (const item of items) {
      if (item.changed) {
        if (run) { out.push(run); run = null; }
        out.push(item);
      } else if (run) {
        run.count++;
        run.lastTime = item.checked_at;
      } else {
        run = { isRun: true, count: 1, firstTime: item.checked_at, lastTime: item.checked_at };
      }
    }
    if (run) out.push(run);
    return out;
  }

  static pageRows(items, changedOnly) {
    const shown = changedOnly ? items : MonitorHistoryTemplates.collapseNoChangeRuns(items);
    return shown.map((item, index) => (item.isRun ? MonitorHistoryTemplates.runRow(item, index) : MonitorHistoryTemplates.changedRow(item, index)));
  }

  static recent(history) {
    const total = history.length;
    const changes = history.filter((h) => h.changed);
    return {
      changeCount: String(changes.length),
      changeWords: ` change${changes.length !== 1 ? 's' : ''} in the last `,
      checkCount: String(total),
      checkWords: ` check${total !== 1 ? 's' : ''}`,
      changes: changes.map((h, index) => MonitorHistoryTemplates.changedRow(h, index)),
    };
  }

  static changedRow(h, index) {
    const diff = MonitorHistoryTemplates.diff(h.diff_summary);
    return {
      key: h.id != null ? `c${h.id}` : `c${index}`,
      kind: 'changed',
      time: TimeText.formatTime(h.checked_at),
      lengthText: `${h.text_length} chars`,
      hasDiff: diff.present,
      stats: diff.stats,
      lines: diff.lines,
    };
  }

  static runRow(run, index) {
    return {
      key: `r${index}-${run.firstTime}`,
      kind: 'run',
      status: `No change${run.count > 1 ? ` (${run.count} checks)` : ''}`,
      time: run.count > 1 ? `${TimeText.formatTime(run.lastTime)} to ${TimeText.formatTime(run.firstTime)}` : TimeText.formatTime(run.firstTime),
    };
  }

  static diff(diff) {
    if (!diff) return { present: false, stats: '', lines: [] };
    const lines = String(diff).split('\n');
    return {
      present: true,
      stats: lines[0] || '',
      lines: lines.slice(1).map((text, index) => ({ key: index, text, tone: MonitorHistoryTemplates._lineTone(text) })),
    };
  }

  static monitorOptions(monitors) {
    return monitors.length
      ? monitors.map((m) => ({ value: m.id, label: m.name }))
      : [{ value: '', label: 'No monitors yet' }];
  }

  static _lineTone(line) {
    if (line.startsWith('+ ')) return 'pcd-diff-add';
    if (line.startsWith('- ')) return 'pcd-diff-remove';
    return '';
  }
}

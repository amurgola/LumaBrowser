import DurationText from '../../../core/llm-server/ui/js/format/DurationText.js';
import TimeText from '../../ui-kit/ui/TimeText.js';
import StatusText from './StatusText.js';

export default class RunList {
  static LIMIT = 10;

  static ROW = '<div class="sapi-run" res-attr="{ \'data-run-id\': id }">'
    + '<span class="luma-badge" res-prop="status" res-style="tone"></span>'
    + '<span class="luma-badge muted" res-display="isTest">test</span>'
    + '<span class="sapi-run-time" res-prop="time"></span>'
    + '<span class="sapi-run-dur" res-display="duration" res-prop="duration"></span>'
    + '<span class="sapi-run-fault" res-display="fault" res-prop="fault" res-attr="{ title: fault }"></span>'
    + '</div>';

  static TEMPLATES = { sapiRun: RunList.ROW };

  constructor(invoke) {
    this._invoke = invoke;
  }

  async load(endpointId) {
    try {
      const runs = await this._invoke('listRuns', endpointId, RunList.LIMIT);
      return { runsState: 'shown', runs: (Array.isArray(runs) ? runs : []).map((run) => RunList.row(run)) };
    } catch (_) {
      return { runsState: 'error', runs: [] };
    }
  }

  static row(run) {
    return {
      key: run.id,
      id: run.id,
      status: run.status || 'unknown',
      tone: RunList.badge(run.status),
      isTest: run.kind === 'test',
      time: TimeText.formatTime(run.startedAt),
      duration: run.durationMs != null ? DurationText.precise(run.durationMs) : '',
      fault: run.fault ? `${run.fault.code || 'fault'}: ${run.fault.message || ''}` : '',
    };
  }

  static badge(status) {
    if (status === 'ok') return 'ok';
    if (status === 'failed') return 'bad';
    return status === 'running' ? 'warn' : 'muted';
  }
}

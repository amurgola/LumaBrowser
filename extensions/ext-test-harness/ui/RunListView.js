import DurationText from '../../../core/llm-server/ui/js/format/DurationText.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import HarnessText from './HarnessText.js';
import RunDetailView from './RunDetailView.js';

export default class RunListView {
  static ROW = '<div class="th-run-item" res-onclick="res.toggleRun" res-attr="{ \'data-run-id\': id }">'
    + '<div class="th-run-header">'
    + '<span class="th-run-status" res-prop="status" res-style="status"></span>'
    + '<span class="th-run-test-name" res-prop="testId"></span>'
    + '<span class="th-run-variant" res-prop="variant" res-display="variant"></span>'
    + '<span class="th-run-time" res-prop="time"></span>'
    + '<span class="th-run-duration" res-prop="duration"></span>'
    + '</div>'
    + '<div class="th-run-summary" res-prop="summaryText"></div>'
    + '<div class="th-run-detail" res-display="open" res-onclick="res.keepOpen">'
    + '<div class="th-run-detail-actions">'
    + UiParts.button({ labelProp: 'copyLabel', on: 'copyRun', small: true, cls: 'th-copy-md-btn', attrs: 'disabled: copyBusy' })
    + '</div>'
    + RunDetailView.MARKUP
    + '</div>'
    + '</div>';

  static EMPTY = '<div class="th-empty">No test runs yet</div>';

  static TEMPLATES = { thRunRow: RunListView.ROW, thNoRuns: RunListView.EMPTY, ...RunDetailView.TEMPLATES };

  static COPY_LABEL = 'Copy as MD';

  static row(run, expanded) {
    const open = !!(expanded && expanded.runId === run.id && expanded.detail);
    return {
      key: run.id,
      id: run.id,
      status: run.status || '',
      testId: run.test_id || '',
      variant: run.variant_id || '',
      time: HarnessText.formatTime(run.started_at),
      duration: DurationText.precise(run.duration_ms),
      summaryText: `${run.summary || ''}${RunListView._counts(run)}`,
      open,
      copyLabel: RunListView.COPY_LABEL,
      copyBusy: false,
      ...RunDetailView.parts(run, open ? expanded.detail : null),
    };
  }

  static _counts(run) {
    const assertions = HarnessText.parseJson(run.assertions) || [];
    if (!assertions.length) return '';
    const pass = assertions.filter((a) => a.passed).length;
    return ` | ${pass} pass, ${assertions.length - pass} fail`;
  }
}

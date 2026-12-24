import ExtIcons from '../../ui-kit/ui/ExtIcons.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class TimedTasksTemplates {
  static RUN = '<div class="tt-run" res-style="expandable ? \'tt-run--expandable\' : \'\'" res-attr="{ \'data-run-id\': id }" res-onclick="res.toggleRunFull">'
    + '<div class="tt-run-head">'
    + '<span class="luma-badge" res-style="badge" res-prop="status"></span>'
    + '<span class="tt-run-time" res-prop="time"></span>'
    + '<span class="tt-run-dur" res-display="duration" res-prop="duration"></span>'
    + '<span class="luma-badge accent" title="Webhook delivered" res-display="webhookSent">webhook</span>'
    + '<span class="ext-layout-spacer"></span>'
    + UiParts.button({
      labelProp: 'copyLabel', on: 'copyLog', small: true, cls: 'tt-copy-log-btn',
      title: 'Copy the full run log as Markdown', attrs: '\'data-run-id\': id, disabled: copyBusy',
    })
    + '</div>'
    + '<div class="tt-run-preview" res-display="!fullShown" res-prop="previewText"></div>'
    + '<pre class="tt-run-full" res-display="fullShown" res-prop="response"></pre>'
    + '</div>';

  static RUNS = '<div class="luma-dockpanel-detail" res-display="open" res-attr="{ \'data-runs-for\': id }">'
    + '<div class="luma-error" res-display="runsState === \'error\'">Could not load runs.</div>'
    + '<div class="luma-empty luma-empty--plain" res-display="runsState === \'empty\'">No runs yet. Click Run to try it now.</div>'
    + '<div class="tt-runs" res-display="runsState === \'list\'" res-prop="runs" res-use="ttRun"></div>'
    + '<div class="tt-runs-pager" res-display="runsState === \'list\'">'
    + UiParts.button({ label: 'Newer', on: 'newerRuns', small: true, cls: 'tt-runs-prev', attrs: 'disabled: !hasNewer' })
    + '<span class="tt-runs-range" res-prop="rangeText"></span>'
    + UiParts.button({ label: 'Older', on: 'olderRuns', small: true, cls: 'tt-runs-next', attrs: 'disabled: !hasOlder' })
    + '</div>'
    + '</div>';

  static TASK = '<div class="luma-dockpanel-row is-clickable" res-style="open ? \'is-open\' : \'\'" res-attr="{ \'data-task-id\': id }" res-onclick="res.toggleRuns">'
    + '<div class="luma-dockpanel-rowhead">'
    + '<span class="luma-dot" res-style="dotClass" res-attr="{ title: dotTitle }"></span>'
    + '<span class="luma-dockpanel-rowname" res-prop="name" res-attr="{ title: name }"></span>'
    + '<span class="luma-badge muted" res-display="paused">Paused</span>'
    + '<div class="luma-dockpanel-rowactions">'
    + UiParts.button({
      labelProp: 'runLabel', on: 'runTask', small: true, cls: 'tt-run-btn', title: 'Run now',
      attrs: '\'data-task-id\': id, disabled: runBusy',
    })
    + '<button class="luma-btn luma-btn--sm tt-more-btn" title="More actions" aria-haspopup="menu" '
    + `res-attr="{ 'data-task-id': id }" res-onclick="res.openTaskMenu">${ExtIcons.MORE}</button>`
    + '</div>'
    + '</div>'
    + '<div class="luma-dockpanel-rowmeta" res-prop="meta"></div>'
    + '<div class="luma-dockpanel-rowerr" res-display="lastError" res-prop="lastError" res-attr="{ title: lastError }"></div>'
    + TimedTasksTemplates.RUNS
    + '</div>';

  static EMPTY = '<div class="luma-empty">No timed tasks yet. Click New task to schedule a prompt that runs on its own.</div>';

  static TEMPLATES = { ttTask: TimedTasksTemplates.TASK, ttRun: TimedTasksTemplates.RUN, ttEmpty: TimedTasksTemplates.EMPTY };
}

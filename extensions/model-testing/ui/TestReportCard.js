import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class TestReportCard {
  static RAW_GONE = 'Raw transcripts are kept for the most recent run in this session only. Run the test again to download them.';

  static TEMPLATE = '<section class="mt-result"><h3 class="mt-result-title"><span res-prop="label"></span>'
    + '<span class="mt-router" res-prop="routerText" res-display="routerText"></span></h3>'
    + '<div class="mt-headline">' + UiParts.badge('overallText', 'overallTone')
    + '<span class="mt-band" res-prop="bandText"></span><span class="mt-worst" res-prop="worstText"></span></div>'
    + '<table class="luma-table mt-table"><thead><tr><th>Capability</th><th>Score</th><th>Detail</th></tr></thead>'
    + '<tbody res-prop="groups" res-use="mtGroup"></tbody></table>'
    + '<div class="mt-note" res-prop="coverageText"></div>'
    + '<div res-display="hasRaw">'
    + UiParts.button({ label: 'Download raw results', on: 'download', small: true, attrs: '\'data-mt-download\': suiteId' }) + '</div>'
    + '<div class="mt-note" res-display="!hasRaw">' + TestReportCard.RAW_GONE + '</div></section>';

  static GROUP_ROW = '<tr><td res-prop="label"></td><td>' + UiParts.badge('scoreText', 'scoreTone') + '</td><td res-prop="detail"></td></tr>';

  static templates() {
    return { mtReport: TestReportCard.TEMPLATE, mtGroup: TestReportCard.GROUP_ROW };
  }

  static row(suite, stored, hasRaw) {
    const report = stored.report;
    return {
      key: suite.id + ':' + (stored.toolRouter || 'unrecorded'),
      suiteId: suite.id,
      toolRouter: stored.toolRouter || null,
      label: suite.label,
      routerText: stored.toolRouter ? 'tool router ' + stored.toolRouter : '',
      overallText: TestReportCard.percent(report.overall),
      overallTone: TestReportCard.scoreTone(report.overall) + ' mt-score',
      bandText: (report.band || '') + (stored.canceled ? ', canceled early' : ''),
      worstText: 'worst decile ' + TestReportCard.percent(report.worstDecile),
      groups: (report.groups || []).map((group) => TestReportCard._group(group)),
      coverageText: TestReportCard._coverageText(report, stored.ranAt),
      hasRaw: !!hasRaw,
    };
  }

  static percent(fraction) {
    return Math.round((Number(fraction) || 0) * 100) + '%';
  }

  static scoreTone(fraction) {
    return fraction >= 0.7 ? 'ok' : 'bad';
  }

  static _group(group) {
    return {
      key: String(group.key || group.label),
      label: group.label || group.key,
      scoreText: TestReportCard.percent(group.score),
      scoreTone: TestReportCard.scoreTone(group.score),
      detail: group.derived ? String(group.detail || '') : TestReportCard._passedText(group),
    };
  }

  static _passedText(group) {
    const failed = (group.failures || []).map((failure) => failure.taskId);
    return group.passed + '/' + group.n + ' passed' + (failed.length ? ', failed: ' + failed.join(', ') : '');
  }

  static _coverageText(report, ranAt) {
    const coverage = report.coverage || { ran: 0, total: 0, skipped: 0 };
    let text = coverage.ran + ' of ' + coverage.total + ' tasks ran';
    if (coverage.skipped) {
      const reasons = Object.keys(coverage.reasons || {}).join('; ');
      text += ', ' + coverage.skipped + ' skipped' + (reasons ? ' (' + reasons + ')' : '');
    }
    const when = ranAt ? new Date(ranAt) : null;
    return when && !isNaN(when) ? text + ' · ' + when.toLocaleString() : text;
  }
}

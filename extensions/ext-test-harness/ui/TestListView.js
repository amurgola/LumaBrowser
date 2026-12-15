export default class TestListView {
  static ROW = '<div class="th-test-item">'
    + '<span class="th-test-suite" res-prop="suite"></span>'
    + '<span class="th-test-name" res-prop="name"></span>'
    + '<div class="th-test-variants" res-prop="buttons" res-use="action"></div>'
    + '</div>';

  static EMPTY = '<div class="th-empty">No tests found. Add .test.js files in extensions/&lt;ext&gt;/tests/</div>';

  static TEMPLATES = { thTestRow: TestListView.ROW, thNoTests: TestListView.EMPTY };

  static RUN_LABEL = 'Run';

  static rows(tests) {
    const rows = [];
    for (const [suite, suiteTests] of Object.entries(TestListView._bySuite(tests))) {
      for (const test of suiteTests) rows.push(TestListView._row(suite, test));
    }
    return rows;
  }

  static _bySuite(tests) {
    const suites = {};
    for (const test of tests) {
      if (!suites[test.suite]) suites[test.suite] = [];
      suites[test.suite].push(test);
    }
    return suites;
  }

  static _row(suite, test) {
    const variants = test.variants || [];
    return {
      key: test.id,
      suite: String(suite),
      name: test.name || '',
      buttons: variants.length ? variants.map((variant) => TestListView._variantButton(test, variant)) : [TestListView._runButton(test)],
    };
  }

  static _variantButton(test, variant) {
    return { key: variant.id, id: variant.id, label: variant.label, tone: '', title: `Run: ${variant.label}`, disabled: false, testId: test.id, variantId: variant.id };
  }

  static _runButton(test) {
    return { key: 'run', id: 'run', label: TestListView.RUN_LABEL, tone: 'primary', title: '', disabled: false, testId: test.id, variantId: '' };
  }
}

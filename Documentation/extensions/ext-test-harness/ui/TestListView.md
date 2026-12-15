# TestListView

`extensions/ext-test-harness/ui/TestListView.js`

The Test Harness "Available tests" list as ResonantJs pieces, drawn by the
[TestHarnessRenderer](TestHarnessRenderer.md) bottom-bar view.

## Members

- `ROW`, `EMPTY`, `TEMPLATES` (`thTestRow`, `thNoTests`): a `.th-test-item`
  (suite, name, buttons) and the `No tests found...` hint. The buttons are the
  shared `action` template ([UiTemplates](../../../core/llm-server/ui/js/templates/UiTemplates.md)),
  so a click calls the view's `action` handler with the button's entry.
- `rows(tests)`: one keyed row per test, grouped by suite in first-seen order;
  `buttons` holds one entry per variant (`label`, `title` `Run: <label>`) or a
  single primary `Run`. Each entry also carries `testId` and `variantId`
  (`''` for the plain Run).

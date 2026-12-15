# ActivityLogMarkup

`extensions/activity-log/ui/ActivityLogMarkup.js`

The Activity Log settings tab markup with its ResonantJs bindings; the
[ActivityLogTab](ActivityLogTab.md) view is mounted on it without markup of
its own.

## Members

- `ActivityLogMarkup.SETTINGS_HTML`: the controls section (`#al-master-toggle`,
  `#al-retention-days`, `#al-retention-rows`, `#al-refresh-callers-btn`,
  `#al-clear-btn`, `#al-save-status`), the per-caller section
  (`#al-caller-count`, `#al-caller-list`), the viewer (`#al-filter-caller`,
  `#al-filter-result`, `#al-filter-search`, `#al-refresh-entries-btn`,
  `#al-entry-list`, `#al-entry-detail`), and the tab's `.al-*` styles in an
  inline `<style>`. The styles stay inline because the settings slot takes one
  HTML string and the manifest has no stylesheet field for shell renderers.
  The markup carries no inline `style=` attributes: layout lives in the `.al-*`
  classes, on tokens.css per the [design system](../../../ui/DesignSystem.md)
  (titled groups without boxes, hairline rows, neutral result words, status
  color only for `failure` and `warning`). The row templates (EntryListView,
  EntryDetailView, CallerListView) use the same classes.
- Bindings: `enabled`, `retentionDays`, `retentionRows` (two-way, saving on
  change and, for the numbers, 500 ms after typing), `statusText`,
  `callerCountText`, the `callers` list (`alCallerRow`, empty `alNoCallers`),
  the filters `filterCaller` (options `callerOptions`), `filterResult`,
  `filterSearch`, the `entries` list (`alEntryRow`) with its empty and error
  lines, and the `detail` pane (one block per `detail.mode`). The caller list
  draws inside its own box (`res-container`). The
  `.al-detail-child:first-of-type` rule is gone: it never matched (the label
  came first) and would have matched inside the children list.

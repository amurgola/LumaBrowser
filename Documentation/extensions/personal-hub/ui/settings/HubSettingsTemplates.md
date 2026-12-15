# HubSettingsTemplates

`extensions/personal-hub/ui/settings/HubSettingsTemplates.js` (ES module)

The pieces the Hub settings sections share now that they draw through a
`ResonantView` (see [BuildingUi](../../../../ui/BuildingUi.md)): the host
element a section's view mounts on, the section heading with its count, a
button with its static hooks, the button bar, and the source row (a calendar,
a task tracker, a signed-in tab, a machine signal) with its dot, badges,
actions and the lines under its head. Imports only `HtmlEscaper` and
`UiParts`, so the Dashboard can serve it (it is in the manifest's
`dashboard.assets`).

## Members

- `host(id)`: `<div id="ext-hub-<id>" res-scope></div>`, what a section's
  `html()` returns; `bind()` mounts the view on it. `res-scope` keeps a view
  around it (the assistant group's) from binding inside it.
- `heading(title, { countVar, countId })`: the `h4.luma-section-label`, with
  a muted badge `#ext-hub-<countId>` bound to the view variable `countVar`.
- `buttons(html, spacing = 'ext-mt-8')`: the left-aligned
  `luma-form-actions` bar.
- `button(label, on, { action, title, id, display, tone, small = true, attrs, cls })`:
  [UiParts](../../../../core/llm-server/ui/js/templates/UiParts.md)`.button`
  with static `id`, `data-action` and `title` hooks, so tests and the e2e
  suites find it before the view first draws; `display` is a `res-display`
  condition for a button that shows only sometimes (Add context, Cancel).
- `action(id, label, target, { tone })`, `badge(label)`,
  `line(kind, text, more)`: entries of a source row's `actions`, `badges`
  and `lines` lists (keyed).
- `SWATCH`: the calendar colour square, reading `swatch`.
- `SOURCE_ROW`, `SOURCE_ROW_PLAIN`, `SOURCE_ROW_CALENDAR`: the row shapes,
  over `{ key, kind, attrs, dot, name, badges, actions, lines }`. `attrs` are
  the row's own attributes (its `data-key`, `data-check` hook), `dot` the
  `luma-dot` tone. Mount a list with `res-use="hubSourceRow"
  res-use-by="kind"`: kind `plain` has no dot, kind `calendar` adds the
  swatch. Lines use `hubRowLine` (the `luma-dockpanel-rowmeta` line) or the
  `hubRowLine:<kind>` a section registers.
- `LINE_META`, `INTERVAL_SLOT` (where a form's schedule goes: the section
  mounts [IntervalPicker](../../../ui-kit/ui/IntervalPicker.md)`.mount` on
  it once drawn, a view of its own), `TEMPLATES` (the row and line templates to spread into a
  view's `templates`).

## Why

Six sections drew the same row by hand in template strings; one keyed
template keeps their look identical and lets a reload patch rows in place
(a ticked calendar or a focused input survives a refresh).

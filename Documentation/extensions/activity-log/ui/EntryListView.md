# EntryListView

`extensions/activity-log/ui/EntryListView.js`

The Activity Log viewer's entry list as ResonantJs pieces, drawn by the
[ActivityLogTab](ActivityLogTab.md) view.

## Members

- `ROW` / `TEMPLATES` (`alEntryRow`): one `.al-entry-row` (local time, short
  caller with the full id as title, summary or action, duration, result badge
  `al-result-<result>` defaulting to `info`); `al-entry-row--selected` while
  its `selected` is true; a click calls the view's `selectEntry` handler with
  the row.
- `row(entry, selectedId)`: the keyed row an entry is drawn from (`key` is the
  entry id), every value already worded.

The empty state (`No entries yet.`, plus the "Logging is off" hint while the
master switch is off) and the `Error: <message>` line are bound in
[ActivityLogMarkup](ActivityLogMarkup.md).

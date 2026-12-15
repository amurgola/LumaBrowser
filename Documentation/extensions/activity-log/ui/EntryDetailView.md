# EntryDetailView

`extensions/activity-log/ui/EntryDetailView.js`

The Activity Log viewer's detail pane as ResonantJs pieces: the `detail`
variable of the [ActivityLogTab](ActivityLogTab.md) view and the templates of
its lists. The pane's markup is in [ActivityLogMarkup](ActivityLogMarkup.md).

## Members

- `SECTION` / `CHILD` / `TEMPLATES` (`alDetailSection`, `alDetailChild`): a
  labelled section (`al-detail-mono` for URL and correlation) and one
  `.al-detail-child` (result badge, action, ` · duration` and summary when
  present).
- `none()`, `loading()`, `error()`: the pane's state with `mode` `none`
  (`Select an entry...`), `loading` (`Loading...`) or `error`
  (`Failed to load entry.`); every other property empty.
- `entry(entry)`: mode `entry`: result and its class, action,
  `caller · start · duration` (`n/a` without one), the Summary, URL, Tab and
  Correlation sections that are present, `Children (n)` with the child rows
  (`No child entries.` when none), and the details as indented JSON.

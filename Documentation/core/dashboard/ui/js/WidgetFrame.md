# WidgetFrame

`core/dashboard/ui/js/WidgetFrame.js`

One grid card as a ResonantJs view: `.db-card.grid-stack-item-content` with
`data-root-id` and `data-kind`, the head (title, the Scheduled badge
`.db-task-badge`, the action buttons), and either the widget body
(`.db-card-body > .cm-live-root`) or the "Missing module" tombstone
(`data-tombstone="1"`, only Remove). A live card has Schedule, Reload, Chat and
Remove; an `extension` card has Reload and Remove. The buttons keep their
classes (`db-ghost db-<action>`) and titles.

`.cm-live-root` is a bare `res-scope`: the widget (a live module or an extension
widget) owns everything inside it. The actions sit in
`<span class="db-card-actions">` (`display: contents`, so the head lays out as
before).

## Methods

- `new WidgetFrame(doc, { rootId, title, kind, tombstone }, handlers)`:
  handlers `{ remove(element), reload(rootId, frame), chat(rootId),
  schedule(rootId, title) }`. The card is drawn at once so GridStack finds its
  drag handle (`.db-card-head`).
- `element`: the card element; `rootId`.
- `liveRoot()`: the current `.cm-live-root`.
- `resetRoot()`: a fresh, empty `.cm-live-root` (a remount starts clean).
- `setTitle(title)`, `setScheduled(bool)`.
- `showTombstone()`: turns the card into "Missing module" with only Remove.

Built and kept by [WidgetCards](WidgetCards.md).

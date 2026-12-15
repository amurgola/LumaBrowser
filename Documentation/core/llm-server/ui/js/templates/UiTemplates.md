# UiTemplates

`core/llm-server/ui/js/templates/UiTemplates.js`

The ResonantJs templates every view gets, registered on each view's instance by
[ResonantView](../resonant/ResonantView.md): small shared pieces drawn from a list of entries inside a row or
a view. See [Building UI](../../../../../ui/BuildingUi.md).

| Name | Entry | Drawn as |
|---|---|---|
| `badge` | `{ label, tone }`, tone `''`, `warn`, `bad` or `muted` | `.luma-badge` |
| `chip` | a string | `.luma-chip` |
| `action` | `{ id, label, tone, title, disabled }`, tone `''`, `primary`, `ghost`, `danger` or `link` | a small `.luma-btn`; a click calls the view's `action` handler with the entry |
| `menuItem` | `{ id, label, danger, disabled }` | `.luma-menu-item`; a click calls the view's `menu` handler with the entry |
| `menuItem:sep` | `{ kind: 'sep' }` on a mount with `res-use-by="kind"` | `.luma-menu-sep` |
| `keyValue` | `{ label, value }` | `.luma-kv-row` |
| `stat` | `{ value, label }` | `.luma-stat` |
| `notice` | `UiTemplates.notice({ kind, title, text, lines, list, listCls, action }, { key, cls, dismissible })` | the [Notice](../notice/Notice.md) callout: `.luma-callout.luma-notice.<kind>` with its title and lines straight in `.luma-notice-body` (parts `noticePart`, `noticePart:title`), then `list` (strings) as a `<ul>` with class `listCls` (part `noticePart:list`, items `noticeListItem`); `action.title` is the action button's tooltip and the entry's `actionBusy` disables it while the action runs; an action button (`.luma-notice-action`, shown when `action` has a `run`; calls the view's `noticeAction` handler) and a close button (unless `dismissible: false`; calls `dismissNotice`), each with the entry. `UiTemplates.noticeKind(kind)` gives the kind (`info` for anything unknown); `NOTICE_KINDS` and `NOTICE_DISMISS_LABEL` are the kinds and the close button's name |

Used as `<span res-prop="badges" res-use="badge"></span>` in a row template, or `res="..."` for a list of
the view. These names are taken on every view; a view's own templates use other names.

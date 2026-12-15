# HubWidgetTemplates

`extensions/personal-hub/ui/widgets/HubWidgetTemplates.js` (ES module)

The markup the Hub's Dashboard widgets share, as ResonantJs template pieces (see
[Building UI](../../../../ui/BuildingUi.md)): put together into the views of
[HubInboxWidget](HubInboxWidget.md), [HubAgendaWidget](HubAgendaWidget.md),
[HubDigestWidget](HubDigestWidget.md), [HubFocusWidget](HubFocusWidget.md),
[WaitingOnView](WaitingOnView.md) and [WaitingOnPanel](WaitingOnPanel.md).
The classes are the existing `hub-*` ones of [HubWidgetStyles](HubWidgetStyles.md).

## Members (static)

- `ERROR_LINE`: `div.hub-error` bound to the view's `error` (shown only while it
  has text); [HubWidgetBase](HubWidgetBase.md) writes it.
- `SNAPSHOT`, `SNAPSHOT_NOTE`, `SNAPSHOT_TEMPLATES`: what was read at an item's
  source, or a reply (`{ from, text }`, `.hub-snapshot`), and a note
  (`.hub-snapshot.is-note`). Register `SNAPSHOT_TEMPLATES` on the view.
- `SNAPSHOT_LIST`: the place in a row for its `snapshot` list (zero or one
  entries, `res-use-by="kind"`), filled from
  [ThreadSnapshots](ThreadSnapshots.md)`.entries` or a hand-off's reply.
- `CONTEXT_TAG`: a context as the Work log's chip (`span.hub-wl-tag`, its swatch
  and name), hidden for none; reads the row's `hasContext`, `contextName`,
  `contextColor`. Register it as `contextTag` and place it with
  `<span res-include="contextTag"></span>` (the Work log's lines and task
  headings, [WorkLogTemplates](../worklog/WorkLogTemplates.md), and
  [DigestView](DigestView.md)'s entries). `static contextTagFields(context)` gives
  those fields from a context `{ name, color }` or null.
- `head(title, rest)`: `div.hub-head` with `h2.hub-title` and the rest of the
  head's markup.
- `icon(name)`: one of [TaskChrome](TaskChrome.md)`.ICONS` in its inline-flex span.
- `settingsButton(on)`: the head's gear (`.hub-icon-btn.hub-open-settings`,
  titled `Hub settings`); a click calls the view's handler `on`, which opens
  [HubSettingsPanel](HubSettingsPanel.md).
- `closeButton(on)`: an overlay's `.hub-btn.hub-close` with the close icon.

Listed in the manifest's `dashboard.assets`.

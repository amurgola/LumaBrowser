# DownloadRowView

`ui/downloads/DownloadRowView.js`

One download on the downloads page as ResonantJs templates (see [BuildingUi](../BuildingUi.md)), and `row(download)`,
the row a download record is drawn from: the kind icon ([FileKind](FileKind.md)), the name, the status and the site it
came from ([DownloadText](DownloadText.md)), a progress bar while it runs, and the actions its state allows. All text
is bound as text, so a file name is never read as HTML.

| State | Shape (template) | Name | Actions |
|---|---|---|---|
| running | `progress` (`downloadRow:progress`) | text | Copy download link, Cancel |
| finished, file on disk | `openable` (`downloadRow:openable`) | button that opens the file | Copy download link, Show in folder, Remove from list |
| finished, file gone ("Deleted") | `plain` (`downloadRow`) | text | Copy download link, Remove from list |
| failed, cancelled | `plain` (`downloadRow`) | text | Copy download link, Remove from list |

A list draws rows with `res-use="downloadRow" res-use-by="shape"`. The actions are a list on the row
(`downloadAction` for an icon button with tooltip and `aria-label`, `downloadAction:cancel` for Cancel); Copy download
link is left out for a download with no address. The name calls the view's `open` handler with the row, an action
calls `act` with its entry (`{ id, downloadId }`). Buttons keep `data-action` and the row `data-id`.

## Progress in place

Chromium reports progress several times a second. Rows are keyed by download id, so a fresh `row()` for the same
download rewrites only its status text and bar width (`fillStyle`, written through the element's style object, which
the page's `style-src 'self'` allows); the Cancel button stays the same element between mouse down and mouse up. A
download whose shape changes (it finished, failed, lost its file) is drawn again from its new template.

## Methods and fields

- `DownloadRowView.TEMPLATES`: the templates above, to register on a view.
- `DownloadRowView.row(download)` -> `{ key, id, shape, stateClass, kindIcon, name, path, status, source, sized, fillStyle, actions }`.

## Globals

None. The icons are `<use>` references into the sprite in [downloads.html](downloads.md).

## Any kind of download (2026-12-23)

The row is drawn from the list's common record ([DownloadSource](../../core/downloads/DownloadSource.md)). Its buttons are exactly the record's `actions` (`BUTTONS`: copy link, Pause, Resume, Cancel, show in folder, remove; a failed download's Resume reads "Try again"), so a file and a model get the same row and nothing here knows which is which. A paused download keeps its bar where it stopped. A model has the `#dl-kind-model` icon and its name does not open it.

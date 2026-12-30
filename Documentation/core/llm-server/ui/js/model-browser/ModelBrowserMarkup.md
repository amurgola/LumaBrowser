# ModelBrowserMarkup

`core/llm-server/ui/js/model-browser/ModelBrowserMarkup.js`

The markup every model browser window draws. A browser ([ModelSearchMarkup](../models/ModelSearchMarkup.md),
[CivitaiModalMarkup](../image-setup/CivitaiModalMarkup.md), [HfImageModalMarkup](../image-setup/HfImageModalMarkup.md)) adds only its words, its own filters and what goes under
its results. **A change here changes every model browser.**

## The shell

`shell({ title, placeholder, modalClass?, boxId?, aboveBox?, filters?, belowResults? })` returns the window (`aboveBox` is markup over the search box's line, which the box keeps to itself: the image search's source tabs):

- the head: title, subtitle (`subtitle`), Minimize (`.ms-min`, hidden unless `minimizable`), Close (`.ms-x`);
- the left pane: the search box alone on its line (`query`), then the order picker (`.ms-order`: `sort`,
  `sortOptions`) and the "how far back" picker (`.ms-days`: `period`, `periodOptions`) on one line, then the
  browser's own `filters` on a line of their own (`.ms-own-filters`), the status line (`statusText`, and
  `hiddenText` with `hiddenTitle`), the error line (`error`, `.ms-error`), the rows (`rows`) and `belowResults`;
- the right pane: `pane`, a list by `kind` (`empty`, `loading`, `error`, `ready`).

The title and placeholder are written as text.

## The shapes

- **A row** (`ROW`, `browserRow`): `{ key, itemId, selected, installed, thumbed, thumbUrl, name, marks, facts,
  dotShown, dotTone, dotTitle, downloads, likes }`. `thumbed` rows draw a picture (or an empty slot) beside the text
  (`.has-thumb`); `installed` rows carry a straight success line (`.is-installed`). `marks` are
  `mark(key, text, look, title)` entries beside the name; `installedMark()` is the "Downloaded" one every browser uses.
- **The pane** (`PANE`, `browserPane:ready`): `{ key, kind: 'ready', name, pageUrl, pageTitle, facts, sampleStrips,
  pickTitle, pickers, notes, bars, lines, cardTitle, cardHtml }`. `pickTitle` is '' and the picker is of kind
  `single` (the verdict line alone) when there is one file or version; several get kind `choice` (a select).
- **The download bar** (`BAR`, `browserBar`): `{ key, name, sizeText, detail }` from the browser, the rest written
  by [ModelBrowserDownload](ModelBrowserDownload.md): the button, the progress strip with Cancel, one message with
  "Show in Models", and a note under it.
- `panes({ empty, loading })`: the browser's words for the pane before a pick and while one loads.

## Templates

`TEMPLATES`: `browserRow`, `browserMark`, `browserPane:error`, `browserPane:ready`, `browserFact`, `browserSamples`,
`browserSample`, `browserPicker`, `browserPicker:single`, `browserNote`, `browserBar`, `browserMessage`,
`browserShow`, `browserLine`. [ModelBrowserWindow](ModelBrowserWindow.md) registers them on every window with the
browser's panes.

## Styles

`.ms-*` in `core/llm-server/ui/css/setup.css`.

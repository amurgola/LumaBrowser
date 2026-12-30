# ViewerPanel

`extensions/models-3d/ui/viewer/ViewerPanel.js`

The viewer's panel: what the model is and how big, how it is drawn, its downloads and the saved models. One
[ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) with pieces from
[UiParts](../../../../core/llm-server/ui/js/templates/UiParts.md), both imported from the gateway (`/llm-ui/...`). It
holds the words and the choices; the [page](ViewerPage.md) acts on them.

## Methods

- `new ViewerPanel({ actions, embedded, accept })`: `actions` is `{ mode(key), grid(on), resetView(),
  downloadStl(heightMm), openFile(File), openSaved(id), removeSaved(id) }`; `accept` is the file box's list of
  extensions.
- `mount(host)`: returns the panel.
- `say(notice)`: the status line. An empty text hides it.
- `showModel({ title, subtitle, facts, fileUrl, fileName, fileLabel, needsHeight })`: shows a model and clears the
  status line. The download link shows only with a `fileUrl`, the print height and its button only with `needsHeight`.
- `dropFile()`: hides the download link, for a model whose saved file was removed while it is on show.
- `showSaved(rows)`: `[{ id, title, meta, current }]`.

## What it shows

- Four modes: Shaded, Clay, Wireframe, Normals; the Grid switch; Reset view.
- The print height starts at 80 mm. A value that is not a positive number falls back to that.
- Everything under the title and the status line folds behind a caret (`detailsOpen`). The details start open in a tab
  and folded when `embedded`, so that a small frame shows the model and not the panel.
- `embedded` also hides the card with Open a file and the saved models.
- The file box is cleared after each pick, so the same file can be picked twice in a row.

## Templates

`modeButton`, `toggleRow` and `savedRow` are static strings of this class: no other view draws them, so they have no
row in the [template catalogue](../../../../ui/TemplateCatalogue.md). `facts` uses the shared `keyValue`.

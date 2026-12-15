# LibraryScanMarkup

`core/llm-server/ui/js/models/LibraryScanMarkup.js`

Template and data of the [LibraryScan](LibraryScan.md) view.

## Members

- `MARKUP`: the head (the `[data-ml-scan="run"]` button, "Choose a folder" (`[data-ml-scan="pick"]`) when there is a folder picker, the note) and the `.ml-scan-body`, hidden until a scan ends, holding one body entry drawn by `kind`.
- `TEMPLATES`: the body kinds (failure, `empty` with the files that cannot be linked, `results`), the found-model row (`.ml-scan-row[data-ml-scan-row]` with its `[data-ml-scan="import"]` button and `.ml-scan-status`), "Import all" (`[data-ml-scan="import-all"]`) and the skipped-files fold.
- `results(view, skipped, text)`: the body entry after a scan (view: [ExistingLibraryView](../setup/ExistingLibraryView.md)`.view`); adopted models start done, "Import all" is offered while more than one model can be imported.
- `failure(error)`: the "Scan failed" entry.

## Globals

None.

## Changes (2026-12-14, view)

`head`, `results` and `failure` returned HTML strings; they are a template and data now.

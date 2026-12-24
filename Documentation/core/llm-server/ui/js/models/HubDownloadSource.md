# HubDownloadSource

`core/llm-server/ui/js/models/HubDownloadSource.js`

What a Hugging Face download is to the shared download bar
([ModelBrowserDownload](../model-browser/ModelBrowserDownload.md)) of [ModelSearch](ModelSearch.md).

- `group`: `llm`, the downloads list's name for language model downloads.
- `keyOf(sel)`, `isOf(record, sel)`: a file is the list's record of its file name, an MLX snapshot the one of its
  repository.
- `request(sel)`: `downloadModel({ url, filename, parts, totalBytes })`, or `{ mlx, repoId }`.
- `words()`: Download, then Downloaded.
- `has(sel)`: the quant was in the models folder before the window opened (`sel.installedPath`).
- `canShow`, `show`: by the record's `savePath`, else that path; closes the window and dispatches the
  [ShowModelEvent](ShowModelEvent.md), which opens the model's row in Setup.
- `finished()`: dispatches `luma-models-changed`, so Setup reads the models folder again.

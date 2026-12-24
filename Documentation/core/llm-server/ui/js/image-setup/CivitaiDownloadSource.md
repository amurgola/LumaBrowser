# CivitaiDownloadSource

`core/llm-server/ui/js/image-setup/CivitaiDownloadSource.js`

What a CivitAI download is to the shared download bar
([ModelBrowserDownload](../model-browser/ModelBrowserDownload.md)) of [CivitaiModal](CivitaiModal.md), so a CivitAI
install is tracked exactly like a Hugging Face download.

- `group`: `image`, the downloads list's name for image model downloads.
- `isOf(record, pick)`: the list keeps a CivitAI download under its model page address
  (`https://civitai.com/models/<model>?modelVersionId=<version>`, written by `DownloadOrigin.civitaiModel` in main);
  `idsOf(url)` reads the two ids back and they are compared with the pick's.
- `request(pick)`: `importModelFromCivitai` for a checkpoint, `importLoraFromCivitai` for a LoRA, each with
  `{ modelId, versionId, fileId }`. Both already run through the downloads list in main
  ([ImageModelDownloads](../../../../image-server/ipc/ImageModelDownloads.md)).
- `words(pick)`: the pick's own (`Install` / `Installed`, `Add to library` / `In library`, and its note).
- `has(pick)`: the window knows the version is here (`CivitaiModal.holds`).
- `canShow`, `show`: a checkpoint leads to its row and Tune dialog (`panel.focusModel(id, 'tune')`, the id from
  `CivitaiModal.modelIdOf`); a LoRA has no row of its own.
- `answered(pick, result)`: hands the app's answer to `CivitaiModal.noteAnswer`.

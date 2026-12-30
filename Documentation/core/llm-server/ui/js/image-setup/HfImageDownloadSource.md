# HfImageDownloadSource

`core/llm-server/ui/js/image-setup/HfImageDownloadSource.js`

What a Hugging Face image download is to the shared download bar ([ModelBrowserDownload](../model-browser/ModelBrowserDownload.md)) of [HfImageModal](HfImageModal.md).

- `group`: `image`, the downloads list's name for image model downloads.
- `isOf(record, pick)`: the list names a catalog download by its model id and no address; an import by the repo's page address and the file's name (written by `ImageModelDownloads.repo` in main).
- `request(pick)`: `downloadModel({ id, quant })` for a file that is a catalog model's, so the model installs with the files it needs; else `importModelFromRepo({ url: <repo page>, file: <repo path> })`. Both run through the downloads list in main ([ImageModelDownloads](../../../../image-server/ipc/ImageModelDownloads.md)).
- `words(pick)`: `Install` / `Installed` and the pick's note.
- `has(pick)`: the window knows the file is installed (`HfImageModal.holds`).
- `canShow`, `show`: closes the window and opens the installed model's row (`panel.focusModel`), an import with its Tune dialog because its settings are its base's.
- `answered(pick, result)`: hands the app's answer to `HfImageModal.noteAnswer`.

# ImageModelDownloads

`core/image-server/ipc/ImageModelDownloads.js`

The image model downloads' side of the app's downloads list ([ModelDownloadChannel](../../downloads/ModelDownloadChannel.md) for `core.imageServer.modelEvent`): Cancel reaches the one [ImageDownloadSlot](ImageDownloadSlot.md) (there is no Pause; a cancelled download keeps its bytes and resumes), and each way an image model or LoRA is fetched can be started again from its request.

## Operations

`downloadModel` (the catalog, [CatalogModelInstaller](CatalogModelInstaller.md)), `importModelFromUrl`, `importModelFromRepo`, `importModelFromCivitai` ([ImageModelImporter](ImageModelImporter.md)), `downloadLora` ([ImageLoraLibrary](ImageLoraLibrary.md)), `importLoraFromCivitai` ([CivitaiLoraInstaller](CivitaiLoraInstaller.md)). Each is described from its request: a catalog id, a link with its site, a Hugging Face repo page (`repo(args)`: with the file's name when the request names a file, which is how the image search finds its download in the list), a CivitAI model page.

## Methods

- `register({ list, slot, installer, importer, loras, loraInstaller })` -> the channel. [ImageIpcHandlers](../ImageIpcHandlers.md) starts each of the six through `run(<operation>, args, { event })`.
- `registered(list?)`: the CivitAI page offer ([CivitaiSiteSetup](../civitai/CivitaiSiteSetup.md)) starts its install through it.
- `civitai(args)`.

A model imported from a file on disk and a companion-file update start outside the channel: listed, not resumable from the list.

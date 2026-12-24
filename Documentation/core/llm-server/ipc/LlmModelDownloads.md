# LlmModelDownloads

`core/llm-server/ipc/LlmModelDownloads.js`

The language model downloads' side of the app's downloads list ([ModelDownloadChannel](../../downloads/ModelDownloadChannel.md) for `core.llmServer.modelEvent`): Cancel and Pause reach the one [LlmDownloadSlot](LlmDownloadSlot.md), and a download starts, and starts again for a resume from the list, from the request the model windows send ([ModelFileDownloader](ModelFileDownloader.md)`.download`).

## Methods

- `register({ list, slot, downloader })` -> the channel. [LlmServerIpcHandlers](../LlmServerIpcHandlers.md) starts `downloadModel` through `run(LlmModelDownloads.MODEL, args, { event })`.
- `registered(list?)` -> the registered channel, or null. The Hugging Face page offer ([HfModelSiteSetup](../site-setup/HfModelSiteSetup.md)) starts its install through it.
- `describe(args)` -> `{ filename, origin, url }`: a file by its name and repository page, an MLX snapshot by its repository.

Drafter and add-on model downloads still start outside the channel: they are listed (their progress is on the streams) and Cancel reaches them through the slot, but they cannot be resumed from the list.

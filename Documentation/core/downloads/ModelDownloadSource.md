# ModelDownloadSource

`core/downloads/ModelDownloadSource.js`

Model downloads (language, image, music and voice models from Hugging Face, CivitAI or a link) as a [DownloadSource](DownloadSource.md) (`id` `model`). The model servers already report every download's progress on their channels ([SenderStream](../shared/ipc/SenderStream.md)); this follows those reports (`SenderStream.observe`), so a download is listed whichever window or dialog started it and goes on being listed when that one closes.

A server that registers its channel (`channel(name, controls)`, see [ModelDownloadChannel](ModelDownloadChannel.md)) also gives the list its Cancel and Pause and the request behind each download, so one that was paused, cancelled, failed or cut off by the app closing can be resumed from the list, in a later run of the app too.

## How a download is followed

- Which channels and messages are downloads: [ModelDownloadStreams](ModelDownloadStreams.md). What a message changes: [ModelDownloadProgress](ModelDownloadProgress.md).
- The first message of a download opens its record. It brings back the record a resume is waiting with, or one left unfinished by the same request (the same file asked for again where it was first asked for continues its row), and otherwise starts a new one. A message that cannot open a download (the echo of one that ended, other work on the channel) opens none; a failure before any progress does, when a request is waiting for it.
- The last message ends it: `done` (and `finalize`) as done, `error` as failed with its message, `canceled` as cancelled, `paused` as paused.
- Progress alone is told at most every 250 ms (`PROGRESS_EVERY_MS`); a new step and a change of state always are.
- A download heard nothing of for 5 minutes, on a channel whose server says nothing runs there (or that no server registered), is ended as failed with `STOPPED` (`sweep`, every 30 s).

## What can be done with a record

- Running: Pause and Cancel, when the channel's server gave them.
- Paused, cancelled or failed: Resume, when the record has its request and the channel can start that operation; Remove.
- Done: Show in folder while the file or folder is there; Remove.
- Copy link whenever it has a link.

Resume starts the download again from the request it was first asked with (`channel.run`); the files already on disk make it a resume. It answers once the download has opened (the same record runs again) or the server refused it (the reason is returned, and the record stays as it was).

## Across runs of the app

Records are kept in the settings db under `core.downloads.models` (written when a download opens, ends or is removed; at most 50, the oldest finished ones making room, an unfinished one never dropped). A download that was running when the app closed comes back paused: its bytes are on disk and its request resumes it.

## Methods

- `new ModelDownloadSource({ db?, observe?, now?, files? })`, `keepIn(db)`, `start()`, `stop()`.
- `channel(name, controls)` -> the [ModelDownloadChannel](ModelDownloadChannel.md); `channelNamed(name)`.
- `list()`, `act(action, localId)`, `clearFinished()` (paused downloads stay), `onMessage(channel, message)`, `sweep()`.

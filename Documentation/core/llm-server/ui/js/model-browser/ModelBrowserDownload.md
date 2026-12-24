# ModelBrowserDownload

`core/llm-server/ui/js/model-browser/ModelBrowserDownload.js`

The download bar of every model browser window, so a download is tracked and shown one way wherever it was found.
The bar is drawn from the app's downloads list ([DownloadsFollower](../models/DownloadsFollower.md)), never from
the request the window sent:

- The picked file is downloading: the progress bar, "Part 2 of 5 · 3.0 GB / 9.0 GB" (the record's phase and bytes),
  Cancel (through the list, once).
- It was paused or cancelled: "progress is saved, downloading again resumes", and the button reads Resume.
- It failed: "Download failed: <reason>".
- It is done and still there, or was there before the window opened: the button says so (the source's `done` word)
  and "Show in Models" sits under it where the source can lead there. No sentence repeats it.
- Another download of the same kind is running: the button is off and a line names that file.
- The app turned the request down before any download existed: its reason, until the next try.

The download belongs to the list: it goes on when the window shows another model, is minimised or closes, and the
bar finds it again when a window comes back to its file, also one started from a web page or resumed from the
downloads page.

## The source

What differs between browsers is a source object
([HubDownloadSource](../models/HubDownloadSource.md), [CivitaiDownloadSource](../image-setup/CivitaiDownloadSource.md)):

| Member | Is |
|---|---|
| `group` | the list's name for this kind of download (`llm`, `image`) |
| `keyOf(pick)` | a string naming the pick |
| `isOf(record, pick)` | whether a record of the list is the pick's download |
| `request(pick)` | asks the app for it |
| `words(pick)` | `{ go, done, note? }`: the button at rest, once it is there, a line under the bar |
| `has(pick)` | it was there before any download of the list |
| `canShow(pick, record)`, `show(pick, record)` | whether and how "Show in Models" leads to it |
| `finished?(pick)` | a download of it ended well while the window followed it |
| `answered?(pick, result)` | the app's answer to `request`, for a browser that keeps more of it |

## Methods

- `new ModelBrowserDownload(window, source)`: `window` is the
  [ModelBrowserWindow](ModelBrowserWindow.md) (`pick()`, `liveBar()`, `downloads`, `rootApi()`, `markDownloaded()`).
- `sync()`: draws the bar of the pick. `start()`, `cancel()`, `showModel()`: the bar's buttons.

# DownloadsView

`ui/downloads/DownloadsView.js`

The downloads page: every download main knows of, grouped by day ([DownloadGroups](DownloadGroups.md)) and narrowed
by the search box, drawn as rows ([DownloadRowView](DownloadRowView.md)), kept current while downloads run. It binds
the page's own markup ([downloads.html](downloads.md)) as a
[ResonantView](../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on the body, and reads and acts through
`window.lumaDownloads` ([DownloadsPageBridge](../../core/browser/tab-preload/DownloadsPageBridge.md)).

## What the user can do

- **Search** by file name or by the address a file came from.
- **Open** a finished file from its name. A file that has since been moved or deleted says so in a notice, and the
  row turns to Deleted.
- **Copy download link**, confirmed with "Link copied".
- **Show in folder**, for a file that is still there.
- **Cancel** a running download.
- **Remove from list** for one finished download; **Clear all** for every finished one. The files stay on disk.

## View variables

`query` (the search box, two-way), `groups` (`[{ key, label, downloads: rows }]`, drawn with the `downloadDay`
template), `emptyText`, `canClear`, `notice`, `noticeShown`.

## How it stays current

- `{ type: 'download', download }` from main is merged into what is known and the list is given again. Rows and days
  are keyed, so a running download's progress rewrites only its status and bar, and the other rows keep their
  elements. Progress of a download the search hides changes nothing on screen.
- `{ type: 'changed' }` (entries left the list, here or in the toolbar popup) reads the whole list again.

## Methods

- `new DownloadsView(document, bridge, { now })`, `start()`, `reload()`, `render()`, `settled()`.
- Text constants: `EMPTY`, `NO_MATCH(query)`, `MISSING_BRIDGE`, `FILE_GONE`, `LINK_COPIED`; `NOTICE_MS`; `DAY` (the day
  template).

## Pause, resume and models (2026-12-23)

Pause and Resume go to main (`bridge.pause`, `bridge.resume`); a download that cannot be resumed says why in the notice (its server is busy with another, its request is gone). Clear all is offered for finished downloads only (`FINISHED`): a paused one waits to be resumed. The search also finds a download by what it is or where it is from ("image model", "civitai").

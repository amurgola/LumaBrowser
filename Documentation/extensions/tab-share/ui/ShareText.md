# ShareText

`extensions/tab-share/ui/ShareText.js`

The words Tab Share shows for a share in the tab menu, the
[share dialog](ShareDialog.md) and the [settings list](TabShareSettingsPage.md).

## Methods

- `ShareText.viewers(count)`: `1 person watching` / `N people watching`.
- `ShareText.mode(mode)`: `View and interact` or `View only`.
- `ShareText.watching(share)`: the viewers, plus ` (N on video)` when any.
- `ShareText.dot(share)`: `ok` while someone watches, `warn` while live with
  nobody, `bad` while the tab is not running.

## Globals

None.

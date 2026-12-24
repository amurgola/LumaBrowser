# DownloadsMenuSurface

`ui/shell/downloads/DownloadsMenuSurface.js`

The downloads popup as the data the chrome overlay draws (a `downloads` surface, see [OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)): a title row with Clear (while something finished), one row per download (newest first, its state class, status line, progress bar while running, Cancel / Open / Folder actions), then a separator and a "Show all downloads" item (`SHOW_ALL`, action `all`, built by [MenuSurface](../overlay/MenuSurface.md)) that opens the downloads page. With no downloads it is a menu with a "No downloads yet" note and that item.

The popup lists the newest `RECENT` (6) downloads plus any older one still running; the rest is on the downloads page. Keeping it short keeps the last row in view: with the whole history listed, the popup grew past the window and the way to the page was scrolled out of sight.

## Methods

- `DownloadsMenuSurface.build(list)`: the surface.
- `DownloadsMenuSurface.shown(list)`: the downloads the popup lists, newest first.

## Globals

None.

## Any kind of download (2026-12-23)

A row's buttons come from its record's `actions` (`BUTTONS`: Cancel, Open, Folder), so a model download shows Cancel while it runs and Folder once done; pause and resume are on the downloads page. Clear is offered for finished downloads only.

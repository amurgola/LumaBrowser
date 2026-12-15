# SuggestionsSurface

`ui/shell/omnibox/SuggestionsSurface.js`

The suggestion list as the data the chrome overlay draws (a `suggestions` surface, see
[OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)): one `page` row per open tab, bookmark or history hit
(favicon or letter, title, URL, and a "Switch to this tab" or "Bookmark" tag from `TAGS`), a `navigate` row for a
typed address and a `search` row for the query. The keyboard cursor's row is `active`. Text is data: the overlay
writes it as text, so nothing is escaped here.

## Methods

- `SuggestionsSurface.build({ items, active, query, engineName, favicons })`: the surface.

## Globals

None.

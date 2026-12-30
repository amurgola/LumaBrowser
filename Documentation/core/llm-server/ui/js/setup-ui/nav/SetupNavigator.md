# SetupNavigator

`core/llm-server/ui/js/setup-ui/nav/SetupNavigator.js`

Switches the Setup surface's sub-views (LLM, Image, Music, Knowledge, Advanced and extension tabs): the active nav button, the page header, which panes and card groups show, and each view's lazy init. Deep links land in `go()`.

## Methods

- `new SetupNavigator({ doc?, openers?, extensionTabs?, tabNav })`: `openers` maps a view (`image`, `music`, `knowledge`, `advanced`) to its lazy init; `extensionTabs.show(id)` runs for `ext:<id>`; `tabNav` is the [ExtensionTabNav](../extensions/ExtensionTabNav.md) view over `#pageNav` (SetupMain shares one with SetupExtensionTabs).
- `start()`: mounts the nav view with this navigator as its click target (`tabNav.start`), lights the LLM button and writes its header.
- `go(view)`: a bare id that is not a built-in view becomes `ext:<id>`; returns false and parks the view when its button is missing (an extension tab not listed yet). `flushPending()` replays it; `current()` is the current view, kept here (not read from the page).
- `switchTo(name)`, `updateHeader(name)`. `switchTo` hands the view to `tabNav.setCurrent`, which lights its button, and also records the page among
  the search palette's recent places (`llmDiagAPI.palette.record`, titled from
  the header or the extension tab's label; best effort). The `.grid` holds the LLM, Image and Music cards; its `data-view-pane` follows the view so CSS hides other card groups. Extension views title themselves with their nav label under the "Extension" eyebrow.

## Globals

Reads `document` (`#pageEyebrow`, `#pageTitle`, `.grid`, `[data-view-pane]`); the `#pageNav` buttons are the nav view's.

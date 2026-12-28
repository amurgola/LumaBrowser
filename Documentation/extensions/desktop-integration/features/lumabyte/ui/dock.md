# ui/dock

`extensions/desktop-integration/features/lumabyte/ui/dock.html`, `dock.js`

The 36 px button in an attached window's corner: navy glass (white in the app's
light theme), hairline rim, ember underglow and the Luma mark, springing in on attach. Its rim lights while
the panel is open and runs the island's comet while a reply is on the way
(`window.lumabyte.onDock({ open, busy })`). A click calls `dock.toggle`.

## Drawing

`dock.js` (class `LumabyteDock`) is a ResonantView mounted on the page's body,
with the bindings written on the button in `dock.html`: `res-style` adds `in`
(set on the first animation frame, so the entry transition runs), `open` and
`busy` from the view's state, `res-attr` writes the tooltip
`Lumabyte on <label>` (the `label` query parameter, else `this window`), and
`res-onclick` calls `window.lumabyte.dock('toggle')`. The page loads
`core/llm-server/ui/resonant.js` as a classic script before the module, as
[panel](panel.md) does.

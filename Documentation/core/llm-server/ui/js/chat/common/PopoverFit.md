# PopoverFit

`core/llm-server/ui/js/chat/common/PopoverFit.js`

Keeps a composer-anchored popover inside its clip edge: the top of the nearest
scrolling ancestor (the landing's scroll container), not the viewport. The
popover shrinks first, then slides down over its anchor.

## Methods

- `PopoverFit.clipTop(el, root)`.
- `PopoverFit.fitShrinkingChild(pop, child, root, minPanel)`: the gear panel;
  the tools list absorbs the overflow (the panel keeps overflow visible for the
  nested model popover) down to a 72 px list and a `minPanel` panel.
- `PopoverFit.fitScrolling(pop, root, minHeight)`: the model picker scrolls
  itself down to `minHeight`.

## Changes (2026-12-24)

- `clipSides(el, root)`: the left and right edges of everything that clips `el` (the innermost bounds of its scrolling
  ancestors below `root`, the window's where none clips).
- `fitWidth(pop, root, { grows, minWidth })`: a popover pinned to one side of its anchor is as wide as its longest
  row; when the side it grows toward (`left` or `right`) would pass the clip edge, its `max-width` is set so it stops
  `MARGIN` short of it. The model picker opened from the gear panel grew leftward under the sidebar with a long model
  name.
- An unset computed overflow counts as visible (`_clips`), for `clipSides`.

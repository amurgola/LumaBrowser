# GalleryView

`extensions/roleplay-mode/ui/GalleryView.js`

The roleplay gallery and wardrobe: every picture of the story in a modal, grouped (scene shots, scenes, then each character), each with Remove and, for an outfit not worn now, Wear. A change is saved on the story's head (through [StoryStore](StoryStore.md)) and the grid is redrawn in place.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `new GalleryView(ctx).open()`: opens the gallery in an [OverlayHost](OverlayHost.md) (`.rp-gallery-overlay`).
- Markup: `.luma-modal.luma-modal--lg.rp-gallery`, a head ("Gallery", the image count, the `.rp-gallery-x` close button), `.rp-gallery-empty` while there is nothing, then one `.rp-gallery-section` per group holding `.rp-gallery-grid[data-group]` cells. The Wear button sits in a `display: contents` `.rp-gallery-wear` wrapper that carries its `res-display`, since the shared `UiParts.button` it is drawn with takes no display condition.
- `MARKUP`, `GROUP`, `CELL`, `CLOSE_ICON`.

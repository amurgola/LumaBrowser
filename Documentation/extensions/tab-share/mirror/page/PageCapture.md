# PageCapture

`extensions/tab-share/mirror/page/PageCapture.js`

The host page's end of a Live page share: the object
[PageMirror](../PageMirror.md) calls from the main process
(`globalThis.__lumaTabMirror`, in an isolated world).

## Methods

- `sync({ snapshot })` -> `{ ops, snap }`, both JSON text, each empty when
  there is nothing. Operations are drained first, then the snapshot is taken,
  in one call, so a guest joining gets a snapshot that the other guests'
  operations lead up to exactly. The snapshot is `{ base, root, sc }`: the
  page's base address, the document ([MirrorSerializer](MirrorSerializer.md))
  and the window's scroll spot. The first snapshot starts the
  [MirrorJournal](MirrorJournal.md).
- `locate({ i, ri, fx, fy, reveal })` -> `{ x, y, inside }` as fractions of
  this page's viewport, or null when the element is gone. `reveal` scrolls the
  element into view first when its spot is outside.
- `scroll(spot)`: scrolls the page to where a guest scrolled its copy.
- `setValue({ i, v })`: sets the value a guest chose in a dropdown or picker
  and dispatches `input` and `change`; refused (false) for any other element
  and for a disabled one.

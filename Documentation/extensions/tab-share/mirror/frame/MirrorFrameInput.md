# MirrorFrameInput

`extensions/tab-share/mirror/frame/MirrorFrameInput.js`

What a guest does in its copy of the page, reported to the viewer page.
Nothing acts on the copy itself: a link never navigates, a form never
submits, a box is never ticked here. The host page acts, and the copy shows
what the host page then looks like.

## Reports

- Mouse press, release and move (moves at most every `MOVE_MS`, 50 ms):
  `{ t:'el', k:'down'|'up'|'move', i, ri, fx, fy, b, cc }`, the spot inside the
  innermost mirrored element under the pointer
  ([RelativePosition](../shared/RelativePosition.md)), found through shadow
  trees.
- Touch: a tap is reported once, as `{ t:'el', k:'click', ... }` (the mouse
  events a tap also fires are ignored).
- Keys: `{ t:'keydown', key, ctrlKey, shiftKey, altKey, metaKey }` for
  printable and named keys, which are then kept from the copy. The viewer page
  turns them into the same `key` and `text` messages it sends for the picture.
- Copy (Ctrl or Cmd C with a selection) is left to the guest's browser, so text
  can be copied out of the copy. Paste sends the guest's own clipboard as
  `{ t:'text', s }`.
- A dropdown or picker ([MirrorNodePolicy](../shared/MirrorNodePolicy.md)
  `isLocalControl`) is worked in the guest's browser: its pointer and keys are
  not reported, and its choice is, as `{ t:'el', k:'set', i, v }`.
- On a touch screen a tapped text field is blurred and `{ t:'kbd' }` asks the
  viewer page for its own keyboard, so typing goes to the host and not into
  the copy.

## Methods

- `new MirrorFrameInput({ view, ids, policy, position, send, now })`; `start()`.
- `setInteractive(on)`: a viewing guest's copy reports nothing (and still
  never navigates).
- `showFocus(id)`: focuses the copy's element that has the host page's focus
  (0 blurs), for an interacting guest with a mouse.

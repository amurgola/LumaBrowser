# MirrorJournal

`extensions/tab-share/mirror/page/MirrorJournal.js`

Watches the host page and reports what changed since it was last asked, as
operations a guest applies in order. One `MutationObserver` records which
nodes changed; the operations are written at the poll from the page as it then
stands (a parent's children, an attribute's value), never from the steps that
led there, so a burst of changes cannot arrive in the wrong order.

## Operations

- `{ k:'kids', p, c }`: a parent's children as they stand: the number of each
  child the guest has, the full data of each new one.
- `{ k:'attr', i, n, v }`, `{ k:'text', i, v }`.
- `{ k:'val', i, v, ck? }`: a field's value or checked state. Fields are
  polled, so a value the page sets by script with no event is reported too.
- `{ k:'css', i, v }`: rules script added to a `style` element.
- `{ k:'adopt', i, v }`: the adopted stylesheets of a document or shadow root.
- `{ k:'shadow', i, sh }`: a shadow tree attached to an element the guest
  already has (attaching one is not a change the observer sees, so custom
  elements copied without one are checked at each poll).
- `{ k:'scroll', s }`: a scroller's spot ([RelativePosition](../shared/RelativePosition.md)).
- `{ k:'focus', i }`: the focused element (0 for none), through shadow trees.

Changes to a node the guest does not have are skipped: they travel with the
node when it is sent. A removed node that is not back in the page by the end
of the poll is forgotten, on the host here and by the same rule on the guest.

## Methods

- `new MirrorJournal({ document, ids, serializer, position, sent, Observer })`.
- `start()` (watches the document), `stop()`, `isStarted()`.
- `watchRoot(root)`: a copied shadow root is observed and its scrolls heard.
- `watchShadowless(element)`.
- `drain()`: the operations since the last call.

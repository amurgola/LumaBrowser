# MirrorDom

`extensions/tab-share/mirror/frame/MirrorDom.js`

The guest's copy of the shared page: builds the document from the host's
snapshot and patches it with the host's operations
([MirrorJournal](../page/MirrorJournal.md)), filing every node under the
host's number. It builds with DOM calls only (never markup) and asks
[MirrorNodePolicy](../shared/MirrorNodePolicy.md) again before creating an
element or setting an attribute.

## Methods

- `new MirrorDom({ document, ids, policy, position })`.
- `reset(snapshot)`: replaces the whole copy, the frame's own document
  included.
- `apply(ops)`: applies `kids`, `attr`, `text`, `val`, `css`, `adopt` and
  `shadow` operations in order (scroll and focus operations are for
  [MirrorScroll](MirrorScroll.md) and
  [MirrorFrameInput](MirrorFrameInput.md)). An operation for a node the copy
  does not have is ignored. Nodes taken out and not back in the document by
  the end are forgotten.

## Details

- Children are reconciled with the fewest moves: removed ones are taken out
  first, then the rest are walked in order, so a removal moves nothing and an
  insert moves one node (a moved element would restart its animations).
- The copy adds a `base` element with the host page's address as the first
  child of the root element, before the tree joins the document, because
  stylesheets and pictures start loading the moment it does. It sits outside
  the head so a page that rebuilds its head keeps it.
- Rules the host page's script added to a `style` element go in a text node of
  the copy's own, beside any text the element has on the host.
- Adopted stylesheets are real constructed stylesheets, so they cascade as on
  the host. A canvas picture is drawn into the copy's canvas. Scroll
  positions are placed once their elements are in the document.

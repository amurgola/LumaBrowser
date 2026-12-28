# MirrorSerializer

`extensions/tab-share/mirror/page/MirrorSerializer.js`

Turns the host page's nodes into the plain data a guest rebuilds them from,
numbering each one ([MirrorNodeIds](../shared/MirrorNodeIds.md)) and leaving
out what [MirrorNodePolicy](../shared/MirrorNodePolicy.md) keeps on the host.

## Node data

- Text: `{ i, t: 3, v }`.
- Element: `{ i, n, ns?, a?, c?, sh?, v?, ck?, css?, bmp?, sc? }`. `n` is the
  local name, `ns` 1 for SVG and 2 for MathML, `a` the attributes, `c` the
  children.
- Document: `{ i, t: 9, c, ad? }`; a shadow tree (`sh`): `{ i, c, ad? }`.
- Comments, the doctype and everything the policy drops are not sent.

State the markup does not carry:

- `v`, `ck`: a field's current value (through the policy) and checked state.
- `css`: the rules script put in a `style` element that has no text
  (`insertRule`, as styling libraries do; an empty text node is not text).
- `ad`: the stylesheets adopted by a document or shadow root, as CSS text.
- `bmp`: a canvas as a WebP data URL, at snapshot time (not for a canvas over
  4,000,000 pixels or one that refuses to be read).
- `sc`: the scroll spot of an element that is scrolled.

Addresses are sent as written; the guest resolves them against the host page's
address.

## Methods

- `new MirrorSerializer({ ids, policy, sent, position, onShadowRoot, onShadowless })`:
  the hooks tell [MirrorJournal](MirrorJournal.md) about a copied shadow tree
  and about a custom element that has none yet.
- `serialize(node)`: the node and everything under it, or null.
- `shadow(element)`: its shadow tree.
- `attributeOp(element, name)`: `{ k:'attr', i, n, v }` for the attribute as it
  stands (`v` null when absent or not copied).
- `fieldChange(element)`, `cssChange(style)`, `adoptedChange(root)`: what a
  poll should send, or null when nothing changed since it was last sent
  ([MirrorSentState](MirrorSentState.md)). A stylesheet is compared by its
  rule count.

# MirrorNodeIds

`extensions/tab-share/mirror/shared/MirrorNodeIds.js`

The numbers a mirrored page's nodes go by on both sides of a Live page share.
The host page gives every node it sends a number
([MirrorSerializer](../page/MirrorSerializer.md)); the guest's copy files the
nodes it builds under the same numbers ([MirrorDom](../frame/MirrorDom.md)).
Everything that crosses the wire names nodes by these numbers.

## Methods

- `idOf(node)`: the node's number, or 0.
- `nodeOf(id)`: the node, or null.
- `assign(node)` (host): the node's number, given now when it had none.
- `bind(node, id)` (guest): files a node under the host's number.
- `forgetTree(node)`: forgets a node and everything under it, shadow trees
  included. A node that was rebuilt under the same number keeps its entry.
- `clear()`.

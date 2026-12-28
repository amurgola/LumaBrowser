# MirrorSentState

`extensions/tab-share/mirror/page/MirrorSentState.js`

What the host page last sent for the parts of a node that are not in its
markup (a field's value, a stylesheet's rule count, the focused element), so a
poll reports only what changed. Held per node and per facet, weakly, so a
removed node costs nothing.

## Methods

- `differs(node, facet, value)`: whether the value differs from the one last
  sent for that node and facet. It is remembered as sent either way.

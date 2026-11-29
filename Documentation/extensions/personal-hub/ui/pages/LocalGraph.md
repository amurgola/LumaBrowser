# LocalGraph

`extensions/personal-hub/ui/pages/LocalGraph.js`

The small graph on a person or context page, plain SVG (320 by 230, no
library), from [ContactGraph](../../contacts/ContactGraph.md): the open node
in the middle and its neighbours one step out on a ring, contexts first,
then people, then the user. Contexts are squares in their own colour,
people round (the user with a stronger ring). An edge to a context carries
the role, a relation its label (placed nearer the neighbour than the
centre), people often in the same conversations a line as thick as how
often, people only seen in a context a dotted line. Clicking a neighbour
(or Enter on it) opens it; with no neighbours it says "Nothing connected
yet."

## Methods

- `element(doc, graph, onOpen)` -> the element to place.

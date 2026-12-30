# HtmlPatcher

`core/llm-server/ui/js/dom/HtmlPatcher.js`

Writes a new HTML string into an element without rebuilding what has not
changed.

## Methods

- `HtmlPatcher.apply(el, html)`: parses `html` (a `<template>`) and walks the
  nodes of `el` against the new ones. A node that is the same stays (text by
  value, elements by `outerHTML`); a node that is the same kind of element
  (same tag and attributes) but differs inside is patched inside, the same
  way, and the walk goes on; the first node of another kind ends the walk, and
  from there the old nodes are removed and the new ones put in. Returns the
  number of top-level nodes the walk kept. `null` empties the element. Without
  islands the result is always what `el.innerHTML = html` would have produced.
- `HtmlPatcher.island(el, adopt)`: `el` is an element a component drew in place
  of a node of the HTML (the chat draws a reply `<table>` as a grid, see
  [ReplyTables](../chat/tables/ReplyTables.md)). On every patch that reaches it,
  `adopt(fresh)` is asked whether `el` still stands for the fresh node: `true`
  (it has taken what changed from it) keeps `el`, anything else lets the fresh
  node replace it. An island is found where it sits, not only at the same
  position as before, and one that stays is never taken out of the page and
  put back, which would reset a scroll position inside it. Islands are asked
  in the order they sit in.

## Why

The chat's live answer is re-rendered from its whole text on every flush. With
`innerHTML` that rebuilt every node, so a long reply with code blocks got
choppier as it grew: layout and style for thousands of nodes 18 times a second,
images recreated, animations restarted. Streamed text only grows at the end, so
the first changed node is the last block; everything before it keeps its DOM.
The descent matters because the chat renderer joins consecutive paragraphs into
one `<p>` with `<br>`s, so a prose answer is one top-level node: patching
inside it keeps the earlier text nodes and inline elements, and a growing code
block keeps its highlighted spans. This is the DOM half of what Streamdown's memoised blocks do; the
[CodeHighlighter](../markdown/CodeHighlighter.md) cache is the string half.

A node that [StreamFade](../chat/stream/StreamFade.md) has wrapped words in
differs from its fresh counterpart until the fade window passes (about half a
second), so it is patched inside a few more times. The walk goes on past it,
so the blocks after a paragraph that is still fading in keep their elements.
Text that sits loose in the body (the renderer leaves the text after a table
or a code block outside any `<p>`) is one node in the HTML and several while
its words fade in, so the positions after it do not line up: everything after
it is rebuilt for those flushes, except islands, which are found again
wherever they sit.

## Globals

None.

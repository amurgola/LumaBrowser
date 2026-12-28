# PageScripts

`extensions/site-extensions/runtime/PageScripts.js`

The scripts Site Extensions runs inside a page. Two plain functions (`siteExtensionRuntime`,
`siteExtensionElementAt`) whose source is sent to the page, and the class that builds the calls.

## Methods

- `PageScripts.sync(extensions)`: the call that brings a document in line with the extensions that belong on it,
  each `{ id, updatedAt, css, js }`. The JavaScript goes in as source (an async function expression per
  extension), never as a string to evaluate: a page's policy may refuse that. The page answers `{ stale, left }`.
- `PageScripts.settled(ids)`: resolves once the scripts of those extensions have run in the document, with
  `{ id: error or null }`.
- `PageScripts.elementAt(x, y)`: describes the element at a point of the viewport, in the page's own pixels:
  `{ tag, id, path, text, html }` (path: up to five ancestors as `tag#id.class`; text cut to 160 characters,
  markup to 700), or null for the page itself.

## What the page keeps

`window.__lumaSiteExtensions[id] = { version, sheet, style, ran, retired, error, settled }`, for the life of the
document.

`sync(wanted)`:

1. What is in the registry and not wanted loses its CSS. If its JavaScript ran, its entry stays marked retired
   and the document is stale; otherwise the entry goes.
2. Each wanted extension is put in place:
   - same version, not retired: nothing.
   - retired, same version: its CSS comes back; its script is still the right one.
   - another version: the CSS is replaced. If JavaScript already ran, the document is stale and keeps the old
     version; otherwise the new JavaScript is started and the version recorded.
3. Nothing waits for a script: the call answers at once.

CSS goes into a constructed style sheet in `document.adoptedStyleSheets`, which a `style-src` policy does not
block; where constructed sheets do not exist (jsdom) a `<style data-luma-site-extension="<id>">` is used.

A script starts at `DOMContentLoaded` (at once when the DOM is ready). `entry.settled` resolves when it has
finished or failed, or 150 ms after it started when it is still at work (a script may wait for something that
never comes). What it throws, then or later, is kept in `entry.error`. An extension that fails to be put in place
does not stop the others.

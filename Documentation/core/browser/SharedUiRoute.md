# SharedUiRoute

`core/browser/SharedUiRoute.js`

The shared UI files as every `luma:` page can load them. The folder
`core/llm-server/ui` (`resonant.js`, `css/tokens.css` and the other shared
stylesheets, the shared modules under `js/` such as
[ResonantRuntime](../llm-server/ui/js/resonant/ResonantRuntime.md),
[FieldForm](../llm-server/ui/js/forms/FieldForm.md) and the templates) is
served under `/llm-ui/` of the page's own host: `luma://downloads/llm-ui/resonant.js`.
Because the files come from the page's own origin, a page policy of
`script-src 'self'` covers them and needs no change.

[LumaPages](LumaPages.md) adds one such route per page host when it registers
the scheme, and asks `fileFor` first in the handler it uses on an Electron
without `protocol.registerSource`.

A `luma:` page that wants Resonant templates adds
`<script src="llm-ui/resonant.js"></script>` before its module entry and
imports the shared modules from `./llm-ui/js/...`. The framework reads binding
expressions itself on a page whose policy refuses eval
(see [resonant.js](../llm-server/ui/resonant.md)).

## Methods

- `SharedUiRoute.routeFor(host)` returns the `protocol.registerSource` route of
  one page host: `{ match: { host, path: '/llm-ui/' }, source: { type: 'directory', root } }`.
- `SharedUiRoute.fileFor(url)` returns the file a URL under the prefix names,
  or null for a path outside the prefix, one that leaves the folder, or a
  string that is no URL.

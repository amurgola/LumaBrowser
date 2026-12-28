# SiteExtensionSpec

`extensions/site-extensions/SiteExtensionSpec.js`

The contract of a site extension definition. Every write passes through it, so a stored extension is one a page
can run.

## Methods

- `normalize({ name, site, description?, css?, js? })` -> `{ name, site, description, css, js }`, or throws what
  is wrong:
  - `name`: whitespace collapsed, cut to `NAME_CHARS` (80); required.
  - `site`: through [SiteMatch](SiteMatch.md)`.normalize`; required.
  - `description`: flattened to one line, cut to `DESCRIPTION_CHARS` (400).
  - `css`, `js`: trimmed; each at most `CODE_CHARS` (200,000); at least one of them.
  - `js` must compile (`checkJs`).
- `checkJs(js)`: compiles the script with `vm.Script`, never runs it. It is compiled the way a page gets it: as
  the body of an async function, as one value in a list. The list matters: a script that closes its function
  early and opens another (`}); (function () {`) compiles on its own and would break every script sent in the
  same call ([PageScripts](runtime/PageScripts.md)`.sync`).
- `wrapped(js)`: the script as the function a page calls, `(async function () { ... })`. `await` and `return`
  work at its top level.

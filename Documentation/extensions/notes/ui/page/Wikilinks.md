# Wikilinks

`extensions/notes/ui/page/Wikilinks.js`

Wikilinks on the page, with the pattern of [WikilinkParser](../../links/WikilinkParser.md). Finds the unfinished link the caret is in, and turns links in a rendered block's (already escaped) HTML into `<a class="nt-link" data-note="target">shown</a>`, adding `is-missing` when no note has that name; links inside `<code>` and `<pre>` stay text.

## Methods

- `openAt(text, caret)` -> `{ start, query }` or null.
- `key(target)`: lower case, no heading, `.md` or leading slash.
- `render(html, known)`: `known(key)` -> bool.

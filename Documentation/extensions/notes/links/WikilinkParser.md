# WikilinkParser

`extensions/notes/links/WikilinkParser.js`

The `[[wikilinks]]` in a note: `[[Note]]`, `[[Note|shown text]]`, `[[Note#Heading]]`, the note named by title or by its vault path. Links inside fenced code are text. The page's [Wikilinks](../ui/page/Wikilinks.md) uses the same pattern.

## Methods

- `links(text)` -> `[{ target, shown, line }]` (the line trimmed, cut at 200 characters).
- `name(target)` -> the note name: no heading, no `.md`.
- `retarget(text, rename)`: `rename(name)` -> a new name or null; rewrites those links keeping heading and shown text.

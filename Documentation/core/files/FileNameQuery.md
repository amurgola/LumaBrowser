# FileNameQuery

`core/files/FileNameQuery.js`

What someone typed to find a file, and how well a file name answers it. [FileFinder](FileFinder.md) asks it for every
name it meets.

- Plain words must all be in the name, in any order ("report 2024" finds "2024 Annual Report.pdf").
- A query with `*` or `?` is a pattern for the whole name ("*.pdf"), read by
  [GlobPattern](../shell/GlobPattern.md).
- Case and accents do not matter: "resume" finds "Résumé".

| Score | Match |
|---|---|
| 1 | the whole name |
| 0.95 | the name without its extension |
| 0.9 | a pattern |
| 0.85 | the name starts with the text |
| 0.7 | every word starts a word of the name |
| 0.5 | every word is somewhere in the name |
| 0 | no match |

## Methods

- `FileNameQuery.parse(text)` -> a query, or null for empty text.
- `score(name)`.
- `FileNameQuery.fold(text)`: lowercased, with accents folded.

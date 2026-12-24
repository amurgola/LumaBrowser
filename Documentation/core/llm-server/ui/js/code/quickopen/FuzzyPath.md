# FuzzyPath

`core/llm-server/ui/js/code/quickopen/FuzzyPath.js`

Ranks workspace paths against what was typed in [QuickOpen](QuickOpen.md).
The query's letters must all appear in the path, in order; case and spaces in
the query do not matter.

## Methods

- `FuzzyPath.rank(paths, query, limit = 50)`: `[{ path, score, marks }]`, best
  first. `marks` are the matched character positions in `path`. An empty
  query keeps the given order, unmarked. Ties go to the shorter path, then
  alphabetically.
- `FuzzyPath.match(path, needle)`: one path against a lower-case query with no
  spaces; `null` when it does not match.

## How it scores

Four candidate placements are tried and the best one kept: the query as one
unbroken run in the file name, as one run anywhere in the path, each letter at
its last possible place (this lands in the file name whenever the name can
hold the match), and each letter at its first possible place (a folder typed
before its file, `src/ma`). A matched letter scores 1, plus 4 when it follows
the previous match, 3 at the start of a word (after `/ . _ -` or a space, or a
capital after a lower-case letter), 2 inside the file name; a match that
starts the file name gets 6 more. Longer paths lose a hundredth of a point per
character.

## Why

One pass per path, no table per query: twenty thousand paths are ranked in a
few milliseconds, so the list follows the typing without a debounce
(`FuzzyPath.test.js` holds it under 250 ms).

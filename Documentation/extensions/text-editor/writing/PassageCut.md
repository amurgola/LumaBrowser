# PassageCut

`extensions/text-editor/writing/PassageCut.js`

Cuts a readable passage around a place in the text, on word edges, with `...` where it was cut.

## Methods

- `around(text, start, end, radius)`: 400 characters each side by default.
- `spread(hits, count)`: `count` hits spread across the list (first, last, between).

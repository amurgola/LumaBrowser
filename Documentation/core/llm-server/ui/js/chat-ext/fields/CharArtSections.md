# CharArtSections

`core/llm-server/ui/js/chat-ext/fields/CharArtSections.js`

The studio's gated sections as rows to draw: Emotions (after a base face; core
derivatives plus custom emotions with "Add emotion"), Full Body (after every
core emotion), Outfits (after the full body; stored on the sibling model's
`outfits`, "Add outfit"). Pure: it builds rows, finds, adds and removes
derivatives; it draws nothing.

## Methods

- `new CharArtSections({ art, field, siblingModel })`.
- `rows(ref)`: `[{ key, ref, title, locked, lockText, hasGrid, cells, addLabel }]` for the emotions, full body and outfits (the `charartSection` and `charartCell` templates).
- `derivative(key)`: the derivative a cell stands for, or null.
- `add(sectionKey, answer)`: an extra emotion (by name) or an outfit (by description); `remove(key)`: an extra emotion or an outfit (core derivatives cannot be removed); `hasBase()`.
- `ADD`: the add labels and questions per section.

# CharArtStudio

`core/llm-server/ui/js/chat-ext/fields/CharArtStudio.js`

The character-art studio's work: base face (generate or upload), Generate
variations (every core emotion in turn), and ref-conditioned derivatives that
pass the base (or, for outfits, the full body) as `refImages` with
`slot: 'edit'`, so an edit model keeps the identity. The first rendered outfit
becomes the character's `currentOutfit` / `currentOutfitDesc`. It writes the
art into the model and what the user sees into the studio row (FieldTemplates'
`field:charart`).

## Methods

- `new CharArtStudio({ field, art, api, siblingModel, rootModel, ref, row })`: `row()` is the live studio row.
- `rowProps()`: the studio row's properties when the form is drawn.
- `generateBase(row)`, `uploadBase(row, file)`, `generateVariations(row)`, `generateDerivative(key)`, `remove(key)`, `add(sectionKey)`.
- It redraws the sections by assigning `row.sections` (cells that stayed keep their elements); `HINT_MS` is how long the variations button says which emotion it is on.

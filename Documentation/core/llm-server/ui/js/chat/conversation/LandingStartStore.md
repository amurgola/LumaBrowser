# LandingStartStore

`core/llm-server/ui/js/chat/conversation/LandingStartStore.js`

What the user changed about the landing's start cards, kept on this computer in the page's `localStorage` (key
`luma.chat.landingStarts`), like the page's other view preferences. [LandingStarts](LandingStarts.md) applies it when
it builds the cards; [LandingView](LandingView.md) writes it from the cards' buttons.

## Stored shape

`{ hidden: [kind], removed: [key], edited: { key: { title, desc, seed } }, custom: [{ id, title, desc, seed }] }`.

- `hidden`: kinds of suggestion switched off as a whole (`KINDS`: `tab` for open pages, `conversation` for the last
  chat).
- A starter's key is `default:<original title>` for a built-in one (so a reworded starter is still the same one) and
  `custom:<id>` for one the user added.

## Methods

- `new LandingStartStore(storage?, newId?)`: the page's localStorage by default (a store that keeps nothing where the
  page has none).
- `read()`: the shape above, cleaned; empty for nothing stored or anything unreadable.
- `isCustomised()`: true once anything differs from the built-in set.
- `hideKind(kind)`, `removeSeed(key)` (a built-in starter is remembered as removed and loses its rewording; an added
  one is deleted), `saveSeed(key, { title, desc, seed })` (key null adds a starter; returns the key, or null for a
  blank title or text; text is trimmed and cut to `MAX_TITLE` / `MAX_TEXT`), `reset()` (back to the built-in set).

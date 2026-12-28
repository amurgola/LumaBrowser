# MonacoThemes

`core/llm-server/ui/js/monaco/MonacoThemes.js`

The LumaBrowser editor theme, in a dark and a light set.

## Methods

- `MonacoThemes.define(monaco)` defines `luma-dark` once per page (later calls
  do nothing) with the set the page's colour scheme asks for, and redefines it
  when `prefers-color-scheme` changes. Monaco repaints every open editor when
  the theme in use is redefined, so editors need no code of their own.
- `MonacoThemes.THEME_ID`, `reset()` for tests.

## The two sets

| | dark | light |
|---|---|---|
| base | `vs-dark` | `vs` |
| token colours | `RULES` (the chat palette) | `LIGHT_RULES` (at least 4.5:1 on the background) |
| editor chrome | `COLORS`: `#0b1220`, accent cursor, accent scrollbar thumb (15%, 30% on hover) | `LIGHT_COLORS`: `#eef1f6`, accent cursor, a neutral thumb (15% accent does not show on light) |

The backgrounds are `--bg-root` of `tokens.css` in each theme: the editor and
the panel round it are one surface. A page pinned with `data-theme="dark"`
keeps the dark set. The id says "dark" because installed add-ons create their
editors with it.

## Globals

None.

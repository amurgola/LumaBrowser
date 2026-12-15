# TabShareFlags

`extensions/tab-share/ui/TabShareFlags.js`

The share flag on shared live tabs in the main window's tab strip. The strip
is the shell's own keyed view, so this is the one place Tab Share writes into
markup it does not own: it adds `FLAG_SVG` (`.tab-flag.tab-flag-share`) to a
tab's `.tab-flags` slot once and toggles `ext-ts-shared` on the tab; the
stylesheet shows the flag only on a tab with that class. The strip redraws a
tab in place, so both survive its refreshes.

## Methods

- `TabShareFlags.apply(shares)`: flags the tabs of live shares and unflags the rest.
- `TabShareFlags.clear()`: removes `ext-ts-shared` from every tab.

## Globals

Reads and writes the tab strip's `.tab[data-tab-id]` elements.

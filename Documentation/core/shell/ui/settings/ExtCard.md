# ExtCard

`core/shell/ui/settings/ExtCard.js` (ES module)

The extension card every Settings > Extensions pane draws with: Extensions,
Inactive, Browse Extensions, and both lists of Chrome Extensions (installed
and the store). One component is what makes the four panes read as one
system.

## Shape

- **Folded (one line, about 52px):** the active checkbox (only for things
  that are installed), the extension's icon or its initial on a neutral
  square, name and muted version, a one-line summary clamped with an
  ellipsis, a state word when it matters (`Installed`, `Partial support`,
  `Not running`, `Error`), at most one primary action, and a chevron.
- **Unfolded:** a sunken tray (`--surface-sunken`) hangs under the head, the
  same block shape as the New chat tray in the LLM tab: full description,
  `label: value` details (IDs in mono), trusted extra markup (dependency tags,
  why a checkbox is locked), an error line, and the secondary actions
  (Options, Reinstall, Delete or Remove in the danger style).
- Cards are peers in `.ext-item-list`: a `--border-soft` border each, 8px
  apart, no shadow, nothing nested. An open card's border goes to
  `--border-strong` and its head to `--bg-surface-2`.

The checkbox follows the API & MCP tools list: checked is active. Whether an
action says Update or Reinstall is the pane's call: Update only when a newer
version is known, as the folded primary; Reinstall otherwise, in the tray.

## API

Cards are rows of a ResonantView list: a pane's view lists them with
`res-use="extCard"` and registers `ExtCard.TEMPLATES` (the card, its tray parts
and their detail, tag and action rows). The tray is one list of parts drawn by
kind (`res-use-by="kind"`), so `.ext-item-tray-inner > :last-child` still
styles the last part. The root carries `ext-list-item` (and
`ext-list-item--disabled` / `--error`), the name `ext-list-item-name`, the
summary `ext-list-item-desc`, so older selectors and e2e scripts keep working;
`data-card-id`, `data-ext-id` and `data-store-id` stay on the root.

- `ExtCard.card(spec)` returns the row; see the comment in the file for every
  field (tags and the lock reason are fields now, not trusted markup). The row
  keeps `spec` as `source`; every change below recomposes the state word and
  the tray from it.
- `ExtCard.toggle(card)` folds or unfolds; panes call it from their `cardFold`
  handler (the name, summary or chevron). Open cards stay open because rows
  keep their elements across refreshes.
- `ExtCard.setOutcome(card, outcome)` puts the result of an action on the card
  it belongs to. `outcome`: `{ text, tone?: 'warn' | 'bad' | 'ok', detail? }`.
  `text` is a state word on the folded line (the card's own state word hides
  while it shows); `detail` is a line at the top of the tray (`.ext-item-error`
  for `bad`, `.ext-item-outcome` otherwise), and the card opens so the reason
  is in view. `null` removes what an earlier call put there.
- `ExtCard.setError(card, message)`: the live error line at the top of the
  tray (`data-live`), card opened and marked failed.
- `ExtCard.setButton(card, 'primary' | action, { label, disabled })` and
  `ExtCard.buttonLabel(card, button)`: change a button while its action runs;
  a tray button's change is written into the source so it survives a
  recompose.
- `ExtCard.actions(cardId, actions)`: the tray button rows; a handler gets the
  action id (`id`) and the card it belongs to (`target`).
- `ExtCard.initial(name)`: the letter shown when there is no icon.

The pane's view supplies four handlers the templates call: `cardFold`,
`cardCheck` (the checkbox has already written `checked`), `cardPrimary` and
`cardAction`.

Styles: `ui/shell/css/settings-content.css` (`.ext-item*`, plus the
`.ext-pane-*` scaffolding: intro line, head with title and controls, group
labels). The prefix is `ext-item` because `.ext-card` is already taken by
extension configuration panels.

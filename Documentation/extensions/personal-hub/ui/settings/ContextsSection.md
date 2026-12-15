# ContextsSection

`extensions/personal-hub/ui/settings/ContextsSection.js`

The Hub's contexts section: the few companies or areas of life
everything is filed under. Each context has a name and a colour and says
what belongs to it: signed-in tabs, calendars and task trackers (ticked from
what the Hub already knows), plus conversations by name, mail or site
domains, parts of a link and whole apps (typed). The set is saved as one; activity summaries and the
focus view group by it ([ContextService](../../context/ContextService.md)).
Shown in Settings > Hub and in the Dashboard's settings panel
([HubSettingsPanel](../widgets/HubSettingsPanel.md)), so every file it
imports is served there (see [HubSection](HubSection.md)).

## Behaviour

- One block per context: a drag handle, a colour picker (a new block takes
  the next `PALETTE` colour), the name, Up / Down (disabled at the ends),
  Remove. `Add context` appends a blank block at the bottom and focuses its
  name.
- The order is the user's ranking (the assistant's
  [PriorityOrder](../../assistant/priority/PriorityOrder.md)): when two things
  are equally serious, the one in the higher context comes first; a more
  serious one still comes first wherever it is. The help
  (`#ext-hub-ctxOrderHelp`) says so; it is hidden while focused or with
  fewer than two contexts.
- Reordering: drag a block by its handle (`data-drag-handle`, `draggable`)
  onto another; a line above or below the target shows where it lands
  (`box-shadow`), and the drop moves it there. From the keyboard, Up and
  Down do the same (aria-labels `Move <name> up` / `down`) and focus stays
  on the moved block's button. Like any edit, the new order is kept by
  `Save contexts`; the rulings follow context ids, so a reorder or rename
  changes no ruling.
- Three rows of tick boxes, each a rule kind: `Tabs` (`partition`, one box
  per signed-in tab session), `Calendars` (`calendar`) and `Trackers`
  (`tasks`), from `listContextChoices`. A saved value whose choice is gone
  (a closed tab) stays listed as `<value> (not open)`, so a save does not
  silently drop it. A row with nothing to tick says so (`No signed-in tabs
  found yet.` and the like); a failed read of the choices leaves the rows
  empty.
- Five typed rows (`TYPED`), comma separated: `Conversations`
  (`conversation`: a channel or chat by its name, placeholder
  `#acme-project, Dana Reyes`; it wins over the tab it is in, so one channel
  of a shared workspace can belong to this context), `Subject has`
  (`subject`: mail whose subject has one of these words or phrases, whoever
  sent it and whichever mailbox it arrives in), `Domains` (`domain`:
  mail from these domains and notifications from these sites), `Link
  contains` (`url`: a workspace or team id that shows in the address of its
  tab) and `Whole apps` (`app`: everything from an app).
- The help text states the precedence: a named conversation wins, then a
  word in a mail's subject, then (for mail and direct messages) the context
  the user gave the sender under People, then a link match, the tab, the
  domain and the app; anything that matches no context lands in Other.
- Every control is bound two-way to its block's state, so add, reorder
  (drag or Up / Down) and remove keep what was typed, and the blocks are
  keyed rows: a moved block keeps its elements.
- `Save contexts` sends `saveContexts([{ id?, name, color, rules }])` in
  display order; blocks left without a name are dropped rather than refused.

## How it is drawn

One ResonantJs view on the host `html()` returns (`#ext-hub-ctxSection`):
the order help, the blocks (`#ext-hub-ctxList`, `data-index`, the colour
`data-field="color"`, the name `data-field="name"`, the ticks `data-rule`
with their value, the typed rows `data-typed`), `#ext-hub-ctxAddBtn` and
`#ext-hub-ctxSaveBtn`. The handle and the Up / Down / Remove buttons are
lists of zero or one entry, left out while focused (their row templates
keep their own inline styles); `#ext-hub-ctxAddBtn` is hidden with
`res-display` while focused. The drop line is the
target block's state, drawn at once while dragging.

## Methods

- `new ContextsSection(tab)` (see [HubSection](HubSection.md)).
- `focus({ contextId })`: from the next load, only that context's block
  shows; the others are drawn hidden in the same form, so `Save contexts`
  still saves the whole set. Add context, Up, Down and Remove are left out
  while focused. The Dashboard's People page shows a context's rules this
  way ([ContextView](../pages/ContextView.md)).

## IPC

`listContexts`, `listContextChoices`, `saveContexts(contexts)`.

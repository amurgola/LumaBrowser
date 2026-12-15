# GameStripTemplates

`extensions/game-mode/ui/GameStripTemplates.js`

The view of the [game strip](GameStrip.md): its markup, its row templates and
the worded state a game snapshot gives them.

## Members

- `MARKUP`: the strip's markup.
  - head (`.gm-strip-head`): the fold toggle (core's `.cm-plan-toggle` with the
    chevron icon, `data-gm="collapse"`, `aria-expanded` and title from
    `gmFolded`), `.gm-name`, the `.gm-kind` AI tag (shown for AI games only),
    `.gm-status` (class `gm-<status>`, label from `STATUS_LABEL`: Building,
    Ready, Needs fixing, Stopped), `.gm-count`, `.gm-now` (folded only:
    `Writing <span class="gm-now-path">path</span>`), then `.gm-actions`:
    Play (the one primary button), Pop out, Export zip, and one last button
    that is Share link (`data-gm="share"`) for a web game or New game
    (`data-gm="newgame"`, with a title) for an AI game. Every button is
    disabled until the game is `playable`.
  - `.gm-list`: keyed rows, hidden when there are none (always none while
    folded, so a folded strip has no `.gm-row`).
  - `.gm-note`: hidden when there is no note; `gm-note-err` and
    `role="alert"` for an error, else `role="status"`.
- `ROW` / `WORDED_ROW`, registered as `gmRow` and `gmRow:worded`: a `.gm-row`
  with its `.gm-dot <dot>` and `.gm-fname`; the worded one adds
  `.gm-row-state` (`gm-row-bad` on a `bad` dot). A valid file has no state
  element at all.
- `TEMPLATES`, `INITIAL_STATE`: what [GameStrip](GameStrip.md) builds its view
  with.
- `GameStripTemplates.state(game, { collapsed, note })`: the view's variables
  for a snapshot. Rows: one per file (dot `writing` with the word Writing,
  `ok` with no word, `bad` with Has problems), then one per unfinished asset
  with its word from `ART_LABEL` (Waiting for its render, Placeholder, Render
  failed); each keyed by source, kind and path. Finished art has no row, and
  art being rendered is shown by the chat's jobs strip.
- `GameStripTemplates.hasContent(game)`: files, assets or a playable game.
- `GameStripTemplates.isAiGame(game)`: `gameKind === 'ai'`.
- `GameStripTemplates.unfinishedArt(game)`: the assets whose status is not
  `done` (`pending`, `placeholder`, `error`).
- `GameStripTemplates.counts(game)`: `9 files`, plus `art 3 of 4` only while
  some art is not done, joined by a middle dot.
- `GameStripTemplates.writingPath(game)`: the path of the file whose phase is
  `writing`, else `''`.

Text is written by the bindings, so names and paths are never read as markup.

## Globals

None.

# TaskPicker

`extensions/personal-hub/ui/focus/TaskPicker.js`

The focus screen with no session running: `Nothing in focus`, one quiet sentence (`Start a session on one task. Everything else waits until you stop.`), the task in hand offered with `Start` (Enter), and a field to find another task by name (`/` focuses it). Matches show only while typing, at most `MAX_MATCHES` (5), from the board's open tasks; with no match it says `No open task has that in its name.`. The field is also the way into off-board work: whatever was typed is offered as `Start on "<typed>"` (`Not on the board`), the only row when nothing matches and the last row when some do; it starts a session with no board task and that title. Enter in the field starts the first row (the off-board row when nothing matches), the arrow down moves into the list. It never lays out the board.

The latest digest shown under the start offer is not part of this row: it is [HubFocusPage](../pages/HubFocusPage.md)'s digest slot (`HubFocusPage.DIGEST_SLOT`), filled while this screen shows.

The screen is the row [FocusTemplates](FocusTemplates.md)`.PICKER` draws. The find field is bound two-way to the row's `query`; the matches are the row's `matches` (`{ taskId, title, where, offBoard, typed }`, or `{ kind: 'hint', text }`), rewritten on each input. The offer is hidden (not removed) when there is no task in hand.

## Methods

- `new TaskPicker({ inHand, tasks, start, root })`: `tasks()` resolves the open tasks (loaded on the first search); `start({ taskId })` or `start({ title })`; root: the element the screen is drawn in (keyboard focus).
- `row()` -> `{ key: 'picker:<in hand id>', kind: 'picker', hasOffer, offerId, offerTitle, offerWhere, findLabel, query, matches }`; `focusTarget(root)`, `keys()`.
- The row's events: `startOffer()`, `startMatch(match)`, `findInput(row)` (a newer query wins over a slow load of the tasks), `findKey(row, event)`.

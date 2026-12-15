# RulingsSection

`extensions/personal-hub/ui/settings/RulingsSection.js`

The Hub settings section for the assistant's rubric (workstream A): how it decides what may interrupt, as the user reads it. A reference visited rarely, so it stays plain: no counts, nothing that asks for attention. A [HubSection](HubSection.md); every call goes through the assistant's door, `call('assistant', '<ServiceClassName>.<method>', [args])`, to [RubricService](../../assistant/priority/RubricService.md) and [ProfileImporter](../../assistant/priority/ProfileImporter.md).

## Behaviour

- One help line: the most specific ruling decides; yours and your corrections come before your profile, your profile before the built-in ones; no ruling can make a person always interrupt.
- The rulings, grouped `Yours` (the user's own and corrections), `From your profile`, `Built in`; an empty group says `None yet.`. Each row reads the when sentence (the profile label first, as in `R4: A confirmed outage, in Contoso...`), then a quieter line with what it does when the select does not already say it, the note, and where it came from (`Built in, changed by you.`). A switched-off ruling shows `(off)`.
- On each row: a checkbox to use it or not (`data-rul="enabled"`), a select of what happens (`Interrupts you`, `Waits for task end`, `Next digest`, `Dropped`; `data-rul="outcome"`; left out for a ruling that only sets a first action), and `Remove` for the user's own and corrections only. A refusal (above all an interrupt that does not read the content) shows on that row (`data-rul="error"`) in the rubric's own words.
- `Add a ruling` opens a form: context (any, or one), from (anyone, a priority contact, someone who is not, or a named priority contact), ticks for how serious, kind of message, when and focus, then what happens and a note. A refusal shows under the form and nothing is saved.
- `Import a profile`: a file input. The file is read (`ProfileImporter.read`) and planned (`ProfileImporter.plan`), and the plan is shown in words: the context order (new ones marked), each person (found or not, and whether your own choice is kept), the rulings it saves, the ones it skips and why, and the settings it changes. Each person the file could not settle gets "Who is this?": a select of the matching contacts when several matched, otherwise a text field suggesting every contact's name (a datalist; a name no contact has, or one two contacts share, is said in place and not used). A choice asks `ProfileImporter.plan(profile, { people })` again, so what it saves and skips follows before Import; left empty, that person's rulings are skipped and the line says so. `Import` applies it (`ProfileImporter.apply(profile, { people })`) and says `Profile imported: N rulings saved. M skipped.`; `Cancel` drops it.
- While the assistant is not running the list says `Rulings show here once the assistant is on.`

## How it is drawn

One ResonantJs view, mounted by `bind` on the host `html()` returns (`#ext-hub-rulSection`). The groups are keyed rows of `#ext-hub-rulList` (`data-group`), each with its keyed rulings (`data-ruling`); a ruling's tick and outcome select are bound two-way to the row (the select filled with `res-options`), and its outcome select and Remove are lists of zero or one entry, so a ruling without them has no such element. A refusal is passed to the redraw as the row's `error`. The add form (`#ext-hub-rulAddForm`, `data-add` controls, `data-add-list` ticks, `data-add-action` buttons) is always in the page, hidden until opened, and reset to its first choices each time it opens; Add reads the view's state. The profile picker (`#ext-hub-rulFile`) is a list of one entry, so a new key gives a fresh, empty picker after Import or Cancel. `#ext-hub-rulPlan` holds zero or one entry: the plan (`data-role="plan"`, its blocks, the people with `data-person` and `data-pick`, the `#ext-hub-rulContacts` datalist, `data-plan` buttons) or the import's result. `_readFile(file)` is what the picker calls, and the tests call it directly.

## Methods

- `new RulingsSection(tab)`, `html()` (the view's host), `bind(container)` (mounts the view), `load()` (see [HubSection](HubSection.md)).

## Calls

`RubricService.list`, `RubricService.choices`, `RubricService.setEnabled`, `RubricService.setOutcome`, `RubricService.remove`, `RubricService.add`, `ProfileImporter.read`, `ProfileImporter.plan`, `ProfileImporter.apply`. A reply `{ success, result }` is unwrapped; a bare result works too. Listens to no events.

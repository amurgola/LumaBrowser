# SaveNote

`core/llm-server/ui/js/setup-ui/defaults/SaveNote.js`

The note a Setup card shows after a save, shared by the Chat defaults card (`#defaultsSaveNote`) and the Frameworks card (`#runtimesSaveNote`).

## Methods

- `new SaveNote(head, showStopped)`: `head` is the card's [CardHead](../CardHead.md); `showStopped(shown)` shows or hides the card's stopped notice (a `res-display` line at the top of the card body).
- `show(serverStopped)`: a plain save flashes "Saved." beside the pill (`CardHead.flashSaved`, 4 s); a save that stopped the running model shows `STOPPED_TEXT` in the body until the next draw and hides "Saved.". Either replaces the other.

## Why

Moved out of DefaultsCard so the framework option saves say the same thing in the same place (`.card-head > .defaults-saved` in setup.css serves any card head).

## Changes (2026-12-13, ResonantJs view)

The note no longer creates or removes elements: "Saved." is `#defaultsSaveNote` / `#runtimesSaveNote` in llm-tab.html, bound by CardHead, and the stopped notice is part of each card's view. `SHOW_MS` moved to `CardHead.SAVED_MS`.

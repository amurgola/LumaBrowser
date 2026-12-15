# RunsMenu

`core/llm-server/ui/js/chat/tasks/RunsMenu.js`

The popup menu of a scheduled task or a trigger, drawn from entries
(`{ id, icon, text, danger }`) with the `taskMenuItem` template. A picked entry
goes to the caller, who may write an outcome back onto it (its icon and text).

## Methods

- `RunsMenu.open(ctx, event, entries, onPick)`: closes other popups and shows
  the menu at the click, keeping `RESERVE_PX` (200) of room.

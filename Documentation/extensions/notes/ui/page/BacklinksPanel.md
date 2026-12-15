# BacklinksPanel

`extensions/notes/ui/page/BacklinksPanel.js`

The Linked from panel: one row per linking line (`backlinkRows`: the note's title and the line), the count in the heading (`backlinkCount`), a quiet line when nothing links here (`hasBacklinks`). It writes these into the page's view ([NotesPage](NotesPage.md)); the page's `openBacklink` handler opens the note pressed.

## Methods

- `BacklinksPanel.STATE`: the view variables it writes, with their starting values.
- `constructor(view)`; `show(backlinks)`.

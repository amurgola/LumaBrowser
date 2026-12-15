# RosterView

`extensions/roleplay-mode/ui/RosterView.js`

The cast roster: a strip (`.rp-roster`) above the composer with every character's face (their art, or the initial disc that opens the art studio) and name, and a tooltip of who they are and how they stand. Redrawn in place on open, on every world update and after an edit; gone while the story has no characters.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `new RosterView(onDrawArt, doc)`.
- `show(data)`: inserts the strip before `.cm-composer` (once) and draws the chips.
- `remove()`.
- `RosterView.title(character)`: the chip tooltip.

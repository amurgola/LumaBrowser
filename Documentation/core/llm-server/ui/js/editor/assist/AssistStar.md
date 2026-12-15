# AssistStar

`core/llm-server/ui/js/editor/assist/AssistStar.js`

The star feature of a [TextEditor](../TextEditor.md) (`ID` `assist`): the AI button in the rail beside the text (above the history clock), the editor's counterpart of the sparkles button chat-ext's [AssistField](../../chat-ext/AssistField.md) puts on form fields (the roleplay premise, tone and style fields use that one). Same stroked sparkles icon and button style. An [EditorFeature](../EditorFeature.md).

It shows only when the editor's context has `assist: { prompt, title? }` and the editor offers the `assist` tool; the editor's owner gives the prompt at creation (the Text Editor page: rewrite the entire text). The title is the button's tooltip ("Rewrite with AI" without one). The button is a [ResonantView](../../resonant/ResonantView.md) mounted on the element `BUTTON` builds: `offered` decides `hidden`, `working` gives `.is-stop`, `icon` (star or stop) and `label` (title and `aria-label`) follow the state. The editor element's `.is-working` and `.pe-has-star` stay plain class switches on the editing surface's host.

## Behaviour

- A click sends `editor.runTool('assist', { text }, signal)` with the whole text. While it runs the text is read-only, the editor element gets `.is-working` (it carries `.luma-rim`, so the working rim runs round the editor and the accent focus border steps back), other features' displays are dismissed (`editor.lock`), and the star becomes a stop button (`.is-stop`).
- The answer replaces the whole text through `editor.replace`, so Ctrl+Z restores the original in one step; the history records it as an `assist` change labelled with the star's title. A tool error, a failed call, stop or Escape leave the text as it was.
- While it works, no suggestion is asked for and a selection opens no actions.
- The editor's context changing refreshes the button.

## Methods

- `AssistStar.ID`, `TOOL` (`'assist'`), `DEFAULT_TITLE`, `BUTTON`.
- `attach(editor)`, `detach()`, `onContext()`, `isBusy()`.
- `refresh()`: shows or hides the button from the current context and capabilities (the rail column is gone while all its buttons are hidden); also toggles `.pe-has-star` on the editor.
- `isWorking()`, `stop()`.

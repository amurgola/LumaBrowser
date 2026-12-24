# PreviewSession

`core/llm-server/ui/js/code/preview/PreviewSession.js`

The Code surface's live preview, from the page's side. It opens the folder in
the preview tab, reloads it after a save, and turns what that page reports
into the Console list, the runtime marks in the editor and the pane's address
and loading state.

- **What opens.** The open file when it is a page (`.html`, `.htm`), else the
  folder itself (its `index.html`). The address box takes a file of the folder
  (`docs/guide.html`) or any web address (`http://localhost:5173/`, a
  development server the project runs itself).
- **Reload.** `fileChanged()` loads the page again 150 ms later, so Save all
  and a burst of agent edits reload once.
- **Console.** Each `console` event goes into a
  [ConsoleLog](../panel/ConsoleLog.md); the errors that name a file of the
  folder are marked in the editor ([RuntimeMarks](RuntimeMarks.md)). A new
  page load (`navigating`) empties both.
- **End.** `close()` closes the tab; a tab closed from outside (the user
  closing it in the tab strip) arrives as `closed` and closes the pane.

## Methods

- `new PreviewSession(host, { workspace, preview, alsoObserve, setOpen,
  onConsole })`: `preview` is the surface's preview API
  ([CodeSurfaceApi](../../../../preload/CodeSurfaceApi.md)); `setOpen(on)`
  shows or hides the pane's place; `onConsole()` is heard when the console's
  lines change.
- `open()`, `close()`, `isOpen`.
- `fileChanged()`, `clearConsole()`.
- `setCovered(reason, on)`: see [PreviewPane](PreviewPane.md).
- `remark()`: marks the open files again (one was just opened).
- `log`: the ConsoleLog.

A preview that cannot start (`{ success: false, error }`) leaves the pane open
with the reason in it.

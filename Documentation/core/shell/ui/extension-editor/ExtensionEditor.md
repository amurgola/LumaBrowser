# ExtensionEditor

`core/shell/ui/extension-editor/ExtensionEditor.js` (started by `entry.js`)

## Methods

- `new ExtensionEditor(win, doc, parts)`: `dir` and `id` from the query
  (`unknown` without an id; `dir` only prefixes model URIs); the bridge is
  `EditorBridge.fromWindow(win)` (throws without the preload API); `parts`
  (tests): `{ bridge, loadMonaco }`.
- The toolbar (`.editor-toolbar`) is a ResonantView mounted in the constructor:
  `extensionName`, `statusText`, `statusError`, and the `save` / `saveAll`
  handlers its buttons call.
- `start()`: shows the id, wires Ctrl/Cmd+S (calls `save()`), loads Monaco,
  creates the editor, then lists files (opening the one the folder starts from) and registers
  autocomplete in parallel.
- `loadFileTree()` ("Error loading files"): lists the folder and opens `manifest.js` (`EXPECTED_FILES`), else the
  main file [MainFileDetector](../../../llm-server/ui/js/code/start/MainFileDetector.md) finds among the folder's
  files (the folder is flat, so only its top level is looked at). With nothing to start from, or a main file that
  cannot be opened, the start page shows ([EditorStart](EditorStart.md)).
- `openFile(name)` ("Error opening file"): true when the file is now in the editor; hides the start page.
- `newFile()`: the start page's New file. Asks for a name (`Dialogs.prompt`), writes the empty file through the
  bridge, lists the folder again and opens it. A name the folder already has is just opened, never emptied; a
  name the folder refuses shows the reason in the status text.
- `loadAutocomplete(monaco)` (`bridge.autocompleteData()`; main picks the
  extension; "Autocomplete ready" / "Autocomplete unavailable").
- `save()`: "<file> saved", or an alert "Save failed: <message>" and red status.
- `saveAll()`: "<n> file(s) saved".

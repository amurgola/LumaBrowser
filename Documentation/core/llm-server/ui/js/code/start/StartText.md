# StartText

`core/llm-server/ui/js/code/start/StartText.js`

The words of an editor's start page: what shows in place of the text when no file is open. Shared by the Code
surface ([CodeEditorLayout](../CodeEditorLayout.md), [CodeWorkspace](../CodeWorkspace.md)) and the extension
editor ([EditorStart](../../../../../shell/ui/extension-editor/EditorStart.md)), so both say the same thing.

- `StartText.for(hasFiles)` -> `{ title, text }`:
  - a folder with files: "No file is open" / "Pick a file on the left to open it, or start a new one."
  - an empty folder: "This folder is empty" / "Create its first file to get started."
- `StartText.NEW_FILE` ("New file"), `StartText.GO_TO_FILE` ("Go to file"): the buttons' names.

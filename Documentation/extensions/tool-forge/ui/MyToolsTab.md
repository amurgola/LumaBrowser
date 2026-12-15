# MyToolsTab

`extensions/tool-forge/ui/MyToolsTab.js`

The "My Tools" tab: the tools the AI built, import/export, and a full-pane edit view with Monaco, drawn as one
[ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md). Editing a published tool reverts it to a
draft, so the edit view carries Test and Publish (the test-before-publish gate).

State: `loadError`, `mode` (`list` or `edit`), `encryptionAvailable`, `listNotices`, `tools` (rows from
[ToolListView](ToolListView.md)`.row`, keyed by name), `editing` (zero or one [ToolEditView](ToolEditView.md) row:
the edit view binds its inputs, notice and slots to that row).

## Methods

- `new MyToolsTab(el, api)`, `mount()`: injects `<link id="tf-css">`, adds `luma-setup`, mounts the view, refreshes.
- `settled()`: a promise for the moment the pane shows every change.
- `refresh()`: `list` -> tools and `encryptionAvailable`; a failure shows only "Failed to load tools: <message>".
- `openEditor(name)`: `get`; Publish enabled when `lastTest.ok`; draws the edit row, then mounts
  [ToolCodeEditor](ToolCodeEditor.md) in its `[data-tf-editor]` host (a failed load sets the row's `editorFailed`). `closeEditor()` disposes it and refreshes.
- `saveTool()`: saves a draft -> "Saved as a draft (vN). Test it, then publish."; a refused save lists
  `L<line>: <message>` diagnostics.
- `testTool()`: parses the test args (invalid JSON stops with a notice), saves first so the test runs the code on
  screen, runs `test`; a pass unlocks Publish and shows the result truncated to 600 characters.
- `publishTool()`, `saveSettings()` (only filled values; reloads the config status, so the placeholders say
  "(set)" and the boxes empty), `exportTool(name)`, `importTool()` (warnings make a warn notice),
  `deleteTool(name)` (confirmed with [Dialogs](../../../core/llm-server/ui/js/dialogs/Dialogs.md)).

The outcome of an action is the shared `notice` template (class `tf-notice`) in the view on screen; its close
button clears it. Nothing redraws the edit view as a whole, so Monaco stays mounted with its unsaved code
through every save, test and notice.

## Globals

Reads `document`; Dialogs reads `window.LumaModal`.

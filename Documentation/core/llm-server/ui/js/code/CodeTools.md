# CodeTools

`core/llm-server/ui/js/code/CodeTools.js`

The Code surface's tools around the editor, and where they meet:

| Tool | Opens with | Module |
|---|---|---|
| Quick open | Ctrl+P | [QuickOpen](quickopen/QuickOpen.md) |
| Find in files | Ctrl+Shift+F, the explorer's Search icon | [SearchView](search/SearchView.md) |
| Problems and Console | Ctrl+Shift+M, the status bar's problem counts | [BottomPanel](panel/BottomPanel.md) |
| Live preview | the Preview icon at the end of the tab strip | [PreviewSession](preview/PreviewSession.md) |

Each is a [LazyFeature](LazyFeature.md): its module is fetched the first time
the tool is used (`CodeTools.LOADERS`), and each draws into a place the
[CodeEditorLayout](CodeEditorLayout.md) keeps for it.

What crosses between them goes through here: a quick open pick, a search
result and a problem row open a file in the [EditorPane](EditorPane.md); the
problems the [EditorStatus](status/EditorStatus.md) counts fill the Problems
list; the preview's console fills the Console list and the count on the
Preview icon; quick open makes the parked preview tab step aside; a console
error is handed to the conversation.

## Methods

- `new CodeTools(workspace, pane, { sendToChat, previewApi, loaders })`:
  `sendToChat(item, focus)` stages a context chip; `previewApi()` answers the
  surface's preview API or `null` (a page without the desktop app around it);
  `loaders` replaces `LOADERS` in tests.
- `openQuickOpen()`.
- `showSearch(seed?)` (the shortcut: always shows it, the caret in its box; a
  seed is searched for at once), `toggleSearch()` (the icon: search, or back
  to the files).
- `togglePanel(tab)`: opens the panel on `'problems'` or `'console'`; closes
  it when it is already showing that tab.
- `togglePreview()`.
- `fileChanged()`: a file was saved or written by the agent (an open preview
  reloads). `fileShown()`: a file was opened or shown (it may be where a page
  error came from). `folderChanged()`: another conversation's folder, so
  nothing found, listed or previewed in the last one applies.

## Handing an error to the conversation

The Console's icon button on an error stages two context chips
([EditorContext](EditorContext.md) shapes, read by
`IdeContextFormatter` in the main process): the error text with its place
(`path: 'Preview console'`), and the lines of the file around the line it
names (8 on each side, as a `selection`). An error with no file of the folder
stages only the first.

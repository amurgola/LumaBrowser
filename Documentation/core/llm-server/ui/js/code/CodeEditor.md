# CodeEditor

`core/llm-server/ui/js/code/CodeEditor.js`

The Code surface of the LLM tab: a real editor over the open conversation's
folder (the folder the agent edits, for Code mode and Game mode): lazy file
tree, tabbed Monaco editors, save, create, rename, delete. The conversation
stays docked beside it, and like the IDE plugins it turns a selection or file
into a context chip, follows the agent's writes (with a diff against the text
before the write) and inserts a reply's code block at the caret. Files come
only through `api.chat.workspace.*` (root-jailed IPC).

Around the editor are its tools ([CodeTools](CodeTools.md)): quick open, find
in files, a bottom panel of problems and console output, and a live preview
of the project in a real browser tab beside the editor. Each is fetched the
first time it is used, so a surface that is only read costs its editor and
nothing else.

## Methods

- `new CodeEditor({ chatMode?, toolLoaders?, findMainFile? })`; `setChatMode(chatMode)`. `toolLoaders` replaces
  `CodeTools.LOADERS` in tests. `findMainFile(folder)` answers the file a folder opens on, or null
  ([MainFileDetector](start/MainFileDetector.md)`.find` by default).
- `mount(rootEl, api)`: builds the DOM once (`#codeRoot`) and makes the root focusable (`tabindex="-1"`), so a
  press anywhere in the surface puts the keyboard in it. `api.codeSurface`
  ([CodeSurfaceApi](../../../preload/CodeSurfaceApi.md)) is optional: without it there is no preview and the
  browser keeps its own shortcuts.
- `show(conversationId)`: a new conversation resets and loads its folder
  (`workspace.info`, then the root listing and the editor), then opens what the folder starts on (below); the
  same one refreshes from disk (the agent has likely written meanwhile) and opens nothing.
- `hide()`, `hasUnsaved()`.
- `wantsChatDock()`: the Chat button's choice ([ChatDock](ChatDock.md)).
- `isDocked()`: showing, with `body.code-split` (set by the mode toggle).
- `openPath(path, line?)`: a file a tool card or reply names; outside the
  folder says so.
- `insertAtCaret(text)`.
- The text editor's suggestions over Monaco wait while the writing model holds the docked chat's prompt cache: the workspace is given `chatMode.keepsPromptCacheOn(modelRef)` ([ChatMode](../chat/ChatMode.md)); without the chat they are never held.

## What a folder opens on

A folder opens on its main file when one is found: the detector is given the top level as just listed, and may
list one more folder and read one small file through the workspace IPC ([MainFileDetector](start/MainFileDetector.md)).
The tree is opened down to the file. This is the same for every folder the surface shows: a Code mode project, a
game, a site extension's two files.

When no main file is found, when it cannot be opened, and whenever the last open file is closed, the editor's
place is taken by the start page: a title and a line saying what to do next
([StartText](start/StartText.md)), **New file** (the explorer's New file) and, in a folder that has files,
**Go to file** (quick open). It follows the folder while it shows: an empty folder that gets its first entry
changes its words.

Nothing is opened over a file the user picked while the folder was being looked at, nor into a folder the user
left meanwhile.

## Keyboard

| Keys | Does |
|---|---|
| Ctrl+S, Ctrl+Shift+S | save, save all |
| Ctrl+P | go to file (quick open) |
| Ctrl+Shift+F | find in files (the editor's selection, when it is part of one line, is searched for) |
| Ctrl+Shift+M | the Problems list |
| Ctrl+W | close the open file |
| Ctrl+Alt+L, Ctrl+Alt+Shift+L | ask about the selection, add it to the chat |
| Ctrl+F, Ctrl+H, Ctrl+G, F3, F8, F1 | the editor's own find, replace, go to line, next match, next problem, command palette |

They work anywhere in the surface: with the caret in the editor Monaco's own bindings run them
([MonacoEditorHost](MonacoEditorHost.md)), elsewhere the root's `keydown` does (which leaves a chord from inside
the editor alone, so nothing runs twice).

The browser matches its own shortcuts in the main process before a page sees a key, and several of these are
its too (find, history, print, close tab). So while the keyboard is in the surface (`focusin` on the root, until
focus leaves it or the surface hides), the surface tells the browser to leave an editor's chords to the page:
`api.codeSurface.setEditorKeys(on)` ([Accelerators](../../../../browser/Accelerators.md)). In the docked
conversation the browser's shortcuts are its own again.

## Collaborators

- `chatMode.addContext(item, focus)` (legacy `window.LumaChatMode.addContext`,
  ported by A1): stages `{ kind: 'file' | 'selection', path, text, startLine?,
  endLine? }` on the next prompt; `focus` is true for "Ask". A hidden dock is
  shown first.
- Window events: listens to `luma-chat-tool` (detail `{ conversationId, phase:
  'approval' | 'run' | 'done', tool, params, success }`, dispatched by the chat
  shell) and dispatches `luma-code-dock` (the mode toggle re-applies the layout).
- [CodeTools](CodeTools.md): told when a file is saved or written by the agent (an open preview reloads), when
  a file is shown, and when the folder changes.
- [CodeWorkspace](CodeWorkspace.md), [EditorPane](EditorPane.md),
  [FileSaver](FileSaver.md), [DiskSync](DiskSync.md),
  [FileEntryActions](FileEntryActions.md), [AgentWriteFollower](AgentWriteFollower.md),
  [EditorContext](EditorContext.md), [CodeEditorLayout](CodeEditorLayout.md).

## Globals

Reads `window.monaco` (through MonacoLoader), `localStorage` (dock keys),
`window.LumaModal` / native dialogs (through Dialogs). Writes none (legacy
`window.LumaCodeEditor` is gone: the LLM tab entry passes the instance to the
mode toggle and the chat shell).

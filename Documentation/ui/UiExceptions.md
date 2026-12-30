# UI exceptions

All UI is drawn through ResonantJs views ([Building UI](BuildingUi.md)). This page is the register of what is
not, and why. Something that is not on this page and builds UI by hand is a mistake to fix, not a precedent.

There are two lists. **Standing exceptions** are places where a view cannot or should not draw, each with the
rule that keeps the exception small. **Still to convert** is debt: places that should be views and are not
yet.

## Standing exceptions

### 1. Pages where the framework is not loaded

A view needs `resonant.js` on the page. These pages cannot have it.

| Where | Why |
|---|---|
| Scripts injected into web pages the user visits (`extensions/page-change-detector/picker.js`, the site setup and persisted tab scripts, anything sent through `executeJs`) | A foreign page: only the injected script exists there, and it must not leave a framework behind in someone else's page |
| `data:` pages built as strings in the main process (`extensions/desktop-integration/shared/ActivityPages.js`, the browser error page) | A `data:` document has no preload and cannot load a file by path. Inlining the framework into every page string would cost more than the page |
| `core/dashboard/ui/js/FatalNotice.js` | Shown when the page failed to start, which includes the framework failing to load |
| Fakes for headless checks (`extensions/model-testing/gambit/LiveArtifactStubs.js`, `extensions/tool-forge/ui/sandbox/SandboxRunner.js`) | Not page UI: a fake DOM for artifact checks, and a hidden frame used only for a fresh realm |
| `extensions/ext-ui.js` | The classic-script copy of the extension UI kit that installed add-ons written before the module kit still load. Nothing bundled uses it. It goes when every such add-on has shipped a version on the module kit |
| The native mobile app | Not a web page |

Rule: keep such a page static where possible (the activity ring is CSS only). When one grows data-driven UI,
give it a real page (a file the app serves, which can load the framework) instead of growing the string.

### 2. Things that draw themselves

A view owns the element they live in and binds what is around them. It never reaches inside.

| What | Where |
|---|---|
| Editors and terminals | Monaco (`core/llm-server/ui/js/monaco`), xterm (`ui/shell/terminal/TerminalDock.js`, `TabTerminal.js`), the text editor's caret and mirror layers (`core/llm-server/ui/js/editor`) |
| Canvases | The region painter and editor (`chat/region`), pixel art, the media viewer's snapshot canvas, the Advanced placement canvas's drawing, `setup/SpeedSimulator.js`, the 3D viewer's scene (`extensions/models-3d/ui/viewer/ModelScene.js`, three.js) |
| Media elements | `<video>` with a live `srcObject` (the window tab page, the Android device page), the media viewer's `<img>` or `<video>` |
| Frames | Live modules (`core/llm-server/ui/js/live`), the artifact panel's documents (`chat/panel/PanelDocuments.js`), Game mode's play overlay |
| Third-party layout | The Dashboard's GridStack grid |
| Data grids | A chat reply's table drawn by the vendored OpenGridJs (`chat/tables/TableGrid.js`; `chat/tables/ReplyTables.js` makes the host element in place of the `<table>`) |

Rule: the view makes the host element (a slot in its markup) and hands it over once. Showing, hiding,
sizing and labelling the host stay bindings.

### 3. Rendered documents

Content that arrives as text and is turned into HTML by a renderer is written as HTML, sanitised, in one
place.

| What | How |
|---|---|
| A streamed answer | `resonant.stream` with `HtmlPatcher` as the patch function ([chat stream](../core/llm-server/ui/js/chat/stream/StreamView.md)) |
| A settled answer, a note, a reply in the Lumabyte panel | Markdown HTML through `res-html` |
| Highlighted code, a diff | The highlighter's HTML through `res-html` |
| Exported conversations and artifact documents | Whole documents built as strings for a file or a frame |

Rule: `res-html` takes renderer output only. A string concatenated from data is not renderer output: draw
it with a template.

### 4. Icons

An icon is a constant SVG string (`ChatIcons`, `ExtIcons`, `FaviconTemplates`). It is written into a
template as static markup, or chosen by a row through `res-html` or a transform when the row decides which
icon it has. Rule: the string holds no data.

### 5. Outside every view

| What | Why |
|---|---|
| Classes on `document.body` or the page root (`FullscreenMode`, `WindowMode`, `WindowControls`, `ChromeKind`, the chat root's mode classes) | The body is above every view's host. One class owns each toggle |
| `document.title`, the favicon, a stylesheet `<link>` added to the head | Head-level, set by the page's entry or by the feature's styles class |
| A download started with a temporary `<a download>` (`chat/panel/ArtifactDownloader.js`, `ConversationExport`, the model test report, the 3D viewer's STL download) | An action, not UI: the element is never shown |

### 6. Mount hosts

An empty element that a view is then mounted on may be made by hand: a view cannot create its own host.
`ChatMode` makes the six frame elements of the chat this way, and dialogs, popovers and panels make their
host (`TuneDialog`, `ModeLauncher`, `ScheduledTaskView`, `TriggerView`, `GearPanel`, `ModelPicker`,
`RunsMenu`, `ChatModals`, `AgentPicker`, the terminal dock). Assigning a view's own static markup
(`host.innerHTML = MARKUP`, `insertAdjacentHTML` of a static host) is the same thing.

Rule: the host is empty and carries no data. Where the host lives in a page's HTML or in another view's
markup, write it there instead (see "A view inside a view" in [UI patterns](UiPatterns.md)).

### 7. Layout work

Scroll position, focus, selection, and measuring are direct DOM calls made after a flush
(`await view.settled()` or `view.flush()` first): `scrollIntoView`, `focus()`, `setSelectionRange`,
`getBoundingClientRect`, a textarea grown to its content, a popover placed by its measured size, the hidden
probe `ToolbarTips` measures text with. They change no content.

### 8. Elements another party owns

| What | Why |
|---|---|
| Toolbar buttons that extensions add (rows of the slot's [SlotList](../core/shell/ui/slots/SlotList.md); `ui/shell/nav/ExtensionToolbarGroup.js` sets `hidden` on the unpinned ones) | The slot view draws the button; the group only moves it off the bar, and no binding of the row touches `hidden` |
| The wrapper an extension gets from `UISlotManager.register` (a `res-scope` row of the slot's SlotList) | The extension owns its inside: it fills it, mounts its own view on it, or marks it by hand; the slot view binds only the row and redraws it only when that row's own state changes |
| Shell elements an add-on marks (`LiteServerBadge` on `#aiChatToggle`, `TabShareFlags` on the tab strip) | The element belongs to the shell's view. See "Still to convert": the right shape is a slot the shell's view offers |
| Model-authored live modules | Each gets a scoped instance of its own; the host does not draw into it |

## Still to convert

Known places that build or patch UI by hand and should become views. Take one off the list in the change
that converts it.

| Where | What is left |
|---|---|
| Shell elements marked by add-ons (see 8 above) | `LiteServerBadge` (ai-chat) writes the title and dot class of `#aiChatToggle`, which no shell view draws: the shell needs a view on the button and a call the add-on makes instead. `TabShareFlags` (tab-share) adds a flag to tab rows: `TabStripView` needs a `shared` flag on its rows that the add-on sets. Either way the add-on calls something new |

## Adding an exception

1. Check the list above first: most cases are one of the eight kinds, and the kind's rule says how to keep
   it small.
2. If it is a new kind, say in the change why a view cannot draw it (not why it was quicker), add a row
   here, and add a line to the purpose comment of the class that holds it.
3. If it is debt (it should be a view, there was no time), add it to "Still to convert" with what is left.

## Checking

For a count of hand-built sites in a folder, search it for `innerHTML`, `insertAdjacentHTML`, `createElement(` and functions that return a string starting with `<`; each hit is a template's own static markup, one of the exceptions above, or something to convert.

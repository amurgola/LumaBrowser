# ExtensionTabNav

`core/llm-server/ui/js/setup-ui/extensions/ExtensionTabNav.js`

The page half of extension Setup tabs: one nav button in `#pageNav` and one hidden pane in `#setupRoot` per tab. The tab's `group` (see [SetupTabRegistry](../../../../../chat/SetupTabRegistry.md)) places the button: `engines` joins LLM, Image and Music, before Knowledge and `#navAdvanced`; `integrations` (the default) sits under an "Integrations" label; `developer` under a "Developer" label at the end. Each button carries `data-group`; `ExtensionTabNav.groupOf(tab)` normalises the value.

## Methods

- `start(onOpen)`: mounts the nav view on `#pageNav` and sends every button click to `onOpen(view)` (the
  [SetupNavigator](../nav/SetupNavigator.md)).
- `setCurrent(view)`: lights the button of `view` (`settings`, `image`, `music`, `knowledge`, `advanced` or `ext:<id>`), drawn at
  once so it changes with the page header.
- `label(id)`: the extension tab's button label, or null when it has no button.
- `hosts()`: `{ nav, root }` or null; `has(id)`, `ids()`, `pane(id)`.
- `add(hosts, tab)`: button `data-view="ext:<id>"` (class `pagenav-ext`, label as text, an inline `<svg>` icon or the puzzle piece, title = description or label) and pane `#extPane-<id>` showing "Loading…".
- `remove(id)`: returns true when the removed tab was the current view; a group's separator and label go with its last tab.
- `settled()`: resolves once the nav shows every add and removal (SetupExtensionTabs waits for it before a deep link
  looks for a new button).
- `showState(id, kind, message?)`: the pane's state before the extension mounts: `loading`, `offline` (the page runs
  from its `file://` fallback copy, so no bundle can load; it sends the user to Settings > API & MCP) or `failed`
  ("Failed to load this tab: <message>", as text).
- `clearPane(id)`: empties the pane for the extension's `mount()`.
- `ExtensionTabNav.buttonRow(tab)`, `groupOf(tab)`.

## Globals

Reads `document`.

## ResonantJs (2026-12-13)

The buttons are a ResonantView over `#pageNav` with no markup of its own: `llm-tab.html` holds two
`span.pagenav-slot` lists (`display: contents`), `engineTabs` before the Knowledge button and `#navAdvanced` and `tabGroups` at the end. A
group row draws its `.pagenav-sep`, its `.pagenav-group` label and its buttons; a group without buttons is not in
the list. Button rows and group entries are kept objects, so a tab joining or leaving does not redraw the other
buttons. The icon is the one trusted
inline SVG (`res-html`); the label is text. The panes stay plain elements, since each one is handed to its
extension's `mount()`; until then a small state view sits in it. `failedHtml` and `OFFLINE_HTML` are gone
(`OFFLINE_TEXT`, `PANE_STATES`).

## The current button (2026-12-14)

The view also binds the built-in buttons in `llm-tab.html`. Its `current` variable (the view
[SetupNavigator](../nav/SetupNavigator.md) shows) lights a button through `res-style`: the built-in buttons compare
it with their own name, an extension button (`pageNavExt`) with its row's `view`. Clicks are handlers of the view:
`open` for an extension button (it gets the row), `openSettings`, `openImage`, `openMusic`, `openKnowledge` and `openAdvanced` for the
built-in ones (`BUILT_IN_VIEWS`). The view is mounted at start, not on the first extension tab.

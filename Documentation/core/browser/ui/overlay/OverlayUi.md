# ChromeOverlay layer page

`core/browser/ui/overlay/` (page: `core/browser/overlay/overlay.html`, loaded by ChromeOverlay)

A display-only layer drawn from data. The shell renderer never sends markup: it sends a **surface** (a plain
object, cloned over IPC), and [OverlayView](OverlayView.md) draws it with one ResonantJs view and the templates
of [OverlayMenuTemplates](OverlayMenuTemplates.md), [OverlayPanelTemplates](OverlayPanelTemplates.md),
[OverlayPromptTemplates](OverlayPromptTemplates.md) and [OverlaySetupTemplates](OverlaySetupTemplates.md).
[OverlayInput](OverlayInput.md) owns the handlers those templates call and reports the chosen action back to
main. `entry.js` makes the input first, then the view.

The page loads `core/llm-server/ui/resonant.js` as a classic script before the module entry. Its Content Security
Policy is `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: http:`
(no `eval`: the framework's expressions are read without it). Stylesheets: the shared `tokens.css` (the page's only
palette) and `luma-components.css` (class rules only, for `.luma-btn`), then `css/overlay-base.css`,
`overlay-favicon.css`, `overlay-url-suggestions.css`, `overlay-menus.css`, `overlay-notification-dock.css`,
`overlay-downloads.css`, `overlay-zoom.css`, `overlay-prompts.css` and `overlay-site-setup.css`. The page still does not load base.css
(its body padding and background would break the edge-to-edge transparent popup). `.bd-slot` (`display:
contents`) is the wrapper a nested list or an optional icon needs inside a flex row.

Globals: reads `window.overlayAPI`, `getSelection`, animation frames.

## The data contract

Main pushes `overlay:content` with `{ surface, maxHeight, redrawn }` (see [ChromeOverlay](../../ChromeOverlay.md); the
shell calls `chromeOverlayAPI.show({ id, surface, x, y, width, ... })`, usually through
[ChromeOverlayHost](../../../../ui/shell/overlay/ChromeOverlayHost.md)). `surface: null` empties the layer.
`redrawn` is true when the popup on show was drawn again in place (the host's `redraw`).

Every surface and every row has a `key` (stable per row, so a re-sent surface keeps its elements) and a `kind`
that picks its template. Builders in the shell: [MenuSurface](../../../../ui/shell/overlay/MenuSurface.md) (menus),
[BookmarkFolderMenu](../../../../ui/shell/bookmarks/BookmarkFolderMenu.md),
[SuggestionsSurface](../../../../ui/shell/omnibox/SuggestionsSurface.md),
[DownloadsMenuSurface](../../../../ui/shell/downloads/DownloadsMenuSurface.md),
[NotificationDockSurface](../../../../ui/shell/notifications/NotificationDockSurface.md),
[PermissionPrompts](../../../../ui/shell/permissions/PermissionPrompts.md),
[VaultSavePrompt](../../../../ui/shell/vault/VaultSavePrompt.md),
[ToolbarTips](../../../../ui/shell/nav/ToolbarTips.md), [FullscreenMode](../../../../ui/shell/window/FullscreenMode.md)
and [SiteSetupIslandSurface](../../../../ui/shell/site-setup/SiteSetupIslandSurface.md). Reuse them (or the row
shapes below) for a new popup; a kind this page does not know draws nothing.

| Surface `kind` | Fields | Rows |
|---|---|---|
| `menu` | `rows` | `item`, `twoLine`, `sep`, `heading` |
| `folder` | `rows` (empty: "Empty folder") | folder rows |
| `suggestions` | `rows` | `page`, `navigate`, `search` |
| `downloads` | `rows` | `dlTitle`, `download`, `note`, `sep`, `item` |
| `dock` | `cap` (style of the list's max-height), `head` (Clear and Minimise buttons, picked by `action`), `rows` (empty: the dock's empty line) | `entry`, `earlier` |
| `permission` | `title`, `what`, `buttons` | |
| `vault` | `title`, `user`, `dots`, `buttons` | |
| `zoom` | `rows` | `out`, `percent`, `in`, `reset` ([OverlayZoomTemplates](OverlayZoomTemplates.md)) |
| `tip` | `text`, `rules` (the label's style) | |
| `hint` | `text` | |
| `signIn` | `requestId`, `title`, `realmText`, `problemText`, `warningText`, `logins` (`{ id, username, label, hint }`), `unlock` (a permission button while the vault is locked), `draft` (`{ username, password, loginId }`) | |
| `setupPill` | `action`, `label`, `detail`, `icons` | |
| `setupRunning` | `label`, `detail`, `icons` | |
| `setupCard` | `cardCls`, `role`, `ariaLabel`, `label`, `source`, `bodyStyle`, `parts`, `hasInput`, `inputLabel`, `placeholder`, `draft`, `submitAction`, `buttons` | parts `p`, `warning`, `steps` |

Rows:

- **`item`** / **`twoLine`** (menus and the downloads list): `action`, `index`, `label`, `sub` (two-line only),
  `hint` (right-aligned shortcut), `checkLabel` (a check mark), `cls` (`bd-danger`, `is-checked`, `bd-two-line`),
  `title` (hover label, see below), `disabled`, `active`, and an icon: `iconSrc` + `letter` (a favicon with its letter badge fallback, from
  `FaviconCache.rowIcon`), `letter` alone, or `svg` (trusted markup the shell copied from its sprite).
- **`sep`**, **`heading`** (`label`).
- **folder row**: `action`, `index`, `label`, `title`, `active`, `folder` (a nested folder: the folder symbol),
  `iconSrc`, `letter`.
- **`page`** suggestion: `action`, `index`, `active`, `title`, `url`, `tag`, `iconSrc`, `letter`; **`navigate`**:
  `url`; **`search`**: `engine`, `query`.
- **`dlTitle`**: `actions`; **`download`**: `state` (its class), `name`, `path`, `status`, `running`,
  `indeterminate`, `barStyle`, `actions` (`{ action, id, label, title, cls }`); **`note`**: `label`.
- **`entry`** (dock): `index`, `cls`, `active`, `message`, `time`, `actions` (`{ action, id, label }`);
  **`earlier`**.
- **buttons** of the prompts and the island: `{ action, id, label, primary }`; island icons `{ action, name }`
  (`setup-stop` draws the square, anything else the cross).

## What comes back

Every pickable element names the shared handlers (`OverlayMenuTemplates.PICK`): a left or middle press
(mousedown, prevented so the focus stays in the URL bar) or a right-click (contextmenu, cancelled) sends
`chrome-overlay:action` with `{ action, index, id, url: null, value: null, button }` from the row's own data; the
pointer over a row with an `index` sends a hover `{ index }`. The island's text box sends `{ action: submitAction,
index: null, id: null, url: null, value: draft }` on Submit or Enter. The shell's
[OverlayActionRouter](../../../../ui/shell/overlay/OverlayActionRouter.md) routes them.

The `signIn` card is the exception: Sign in and Cancel go to main on `core.httpAuth.signIn` / `core.httpAuth.cancel`
([OverlaySignIn](OverlaySignIn.md)), so a typed password never passes through the shell.

## Hover labels

No row or button in the layer carries a `title` (the operating system's tooltip is not used in the browser chrome).
[OverlayTips](OverlayTips.md) draws the layer's own label instead, in the toolbar labels' look: a menu item's or a
folder row's `title`, a download action's `title`, a download's `path`, an island icon's `name`, the dock's
Minimise and the island's "See what this does" always show one; a `title` that repeats the row's `label`, and a
dock entry's `message`, show one only while that text is cut off (an ellipsis or the dock's four-line clamp).
Explaining words are also on the element as `aria-description`.

`overlay:set-active` with `{ activeIndex }` moves the keyboard cursor: the row of `surface.rows` with that index
gets `active` (drawn as `bd-active`).

## What the layer keeps

A re-sent surface with the same `key` keeps the elements on show, and a `setupCard` keeps what the user typed in
its box (`draft`): the shell re-sends a layer on every resize and state push and never knows the text. Favicons
that fail to load fall back to the letter (`iconFailed` clears the row's `iconSrc`).

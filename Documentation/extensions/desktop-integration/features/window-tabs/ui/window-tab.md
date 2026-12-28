# window-tab (page)

`extensions/desktop-integration/features/window-tabs/ui/window-tab.html`,
`window-tab.css`, `window-tab.js`

A window tab's page: the live view of one desktop window, its title and
program in a slim header (island identity: navy surfaces, ember accent, Luma's
tokens linked from `core/llm-server/ui/css/tokens.css`), a text panel, the
Control switch and a picker. The window handle and its program come in the URL
(`?hwnd=<handle>&app=<exe>`); everything goes through the preload's
`windowTab.call(name, data)` ([preload](preload.md)). The page follows the app's
light or dark theme; the stage around the video and its overlay stay dark in both.

## What it does

- Capture: `navigator.mediaDevices.getDisplayMedia({ video: { frameRate } })`;
  the feature's handler grants this page its own window. The video fills the
  stage (`object-fit: contain`). A track that ends offers Try again.
- State: `state` every second while the tab is visible (5 s hidden), and
  150 ms after the page is resized, each call carrying the stage's size
  (`{ stage: { width, height } }`), which the feature sizes the window to while
  a Tab Share guest has sized the tab: the
  header's title and meta line (`Live view of <app>'s window in LumaBrowser.`),
  `document.title`, the status chip (Starting, Live, Minimized, Closed, No
  picture), the Restore button while minimized, the Control switch enabled only
  while input may go through (its tooltip says why not). The app icon comes
  once from `icon` (also the favicon).
- Text: `text` on the feature's cadence (`textRefreshSec` visible, 45 s hidden)
  into `<pre id="text">` inside `<section id="text-panel">`, kept in the page
  whether the panel shows or not, so reading the tab (the chat's "ask about a
  tab", `getTabSource`) reads the window's title and accessible text. The Text
  button shows the panel beside the view.
- Control (off by default; the stage is focusable and the cursor a crosshair
  while on): a mouse-up on the picture sends `click` with the point as fractions
  of the video's picture and the button; wheel sends `wheel` (batched 90 ms,
  notches per 100 px); typed characters are buffered 160 ms and sent as `text`;
  other keys and modifier combos go as `keys` (`ctrl+shift+s`, `enter`,
  `left`, `f5`; the Meta key is `win`). A refusal shows as a toast.
- Gone: when the window closes the capture stops and the overlay offers the
  picker; "Another window" (header) lists titled app windows from `windows`,
  a click asks `open { hwnd }` and the feature navigates the page to that
  window's URL.

## Structure

`window-tab.js` is the `WindowTabPage` class, a module: one `ResonantView`
bound over the page's own markup (mounted on `document.body`).
`window-tab.html` loads `core/llm-server/ui/resonant.js` by relative path
before the module (a page opened from a file; see
[resonant](../../../../../core/llm-server/ui/resonant.md)). The state carries
the header (title, meta line, app icon), the status chip (`statusKey`,
`statusLabel`), the Control switch (`controlOn`, `controlAllowed`,
`controlTitle`), the overlay and its three buttons, the text panel (`textOpen`
toggles the `collapsed` class; the text stays in the page), the picker and its
`windows` rows (`wtWindow`, with `wtNoWindows` when empty; the last list stays
until the new one arrives) and the toast. Input pass-through is
[StageInput](StageInput.md), wired through the stage's `res-on*` handlers.

`window-tab.css` resets buttons with `all: unset`, which also drops the user
agent's `[hidden]` rule; `button[hidden] { display: none; }` puts it back (before
2026-12-14 the Restore, Try again and Pick a window buttons showed even while
hidden).

Left imperative: the capture stream on the video (`srcObject`),
`document.title` and the favicon link (in the head, outside the bound body).

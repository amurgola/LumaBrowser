# SelectMenu

`core/llm-server/ui/js/select/SelectMenu.js`

The one dropdown of the app. Installed once in a document, it takes over the opened list of every native `<select>`
there. The select stays in the page as the control and as the holder of the value; only its list is replaced, by one
drawn in the app's own style ([SelectMenuView](SelectMenuView.md)), with a filter box when it is long.

## Why

Chromium draws a select's list as a window of the operating system: it cannot be styled, has no filter, and on Linux
looks nothing like the rest of the app. The app had about 100 selects, each with the system list. Replacing each
select with a hand-built control would have meant 100 call sites, their ResonantJs bindings (`res-options`, two-way
values), their labels, their tests and every add-on already installed. Keeping the select and replacing its list
needs none of that: nothing in a page changes, and an add-on gets the new list from the app it runs in.

## Installing

`SelectMenu.install(document)` once, from the document's entry. A second call returns the same instance, also from a second copy of the module (the instance is kept on the document). It is
installed in the shell window ([ShellApp](../../../../../ui/shell/app/ShellApp.md)), the LLM tab
([LlmTabPage](../page/LlmTabPage.md)), the Dashboard, the web app and the Text Editor add-on's page. The document
must load `luma-components.css` (the list's classes and the shared arrow), `tokens.css` and `resonant.js`.

A select written into the document later (a settings tab, an add-on's panel, a redrawn row) needs nothing: the
events are heard at the window, not on each select.

## Which selects

`takes(select)`: a single choice (`multiple` and `size > 1` are list boxes and stay as they are), enabled, and not
inside an element that matches `SelectMenu.NATIVE`:

- `[data-native-select]`: the way to keep the system list for one select or a whole region. Use it only where the
  list cannot be drawn in the document (a select in the shell's chrome with a page view below it).
- `.cm-live-root` (a live artifact a model wrote), `.monaco-editor`, `.opengridjs-grid`: not the app's own markup.

A touch-only device (a phone on the web app) keeps the system picker, which is the better control there.

## Behaviour

- **Opening.** A press with the main button, or Enter, Space, an arrow key, F4 or a typed character on a focused
  select. The event is cancelled, which is what keeps the system list from opening. A typed character goes into the
  filter box, or starts the type-ahead in a short list.
- **The rows** are read from the select when it opens ([SelectMenuRows](SelectMenuRows.md)): options, `<optgroup>`
  headings, disabled options, the selected one. An option's `title` is its note, shown under the list while the
  cursor is on it. While the list is open a MutationObserver reads the options again when they change (a model scan,
  a redraw, a select that is only filled when it is first pressed), keeping the filter; a list that grew to eight
  options or more gets its filter box then.
- **Filter.** From `SelectMenuRows.FILTER_FROM` (8) options up the list has a filter box, which takes the focus.
  A shorter list takes the focus itself and a typed letter moves the cursor to the next option starting with it.
- **Keys** ([SelectMenuKeys](SelectMenuKeys.md)): arrows and Page keys move the cursor and never choose; Enter (and
  Space without a filter box) chooses; Escape closes; Tab closes and lets the focus move on from the select.
- **Choosing** closes the list, gives the select the focus, sets `selectedIndex` and dispatches bubbling `input` and
  `change` on the select, as a user's choice does. Choosing the option that is already selected dispatches nothing.
- **For a screen reader** the filter box is a combobox named "Filter" plus the select's name (its `aria-label`, or
  its label's words), the list a listbox, and whichever of the two holds the focus names the highlighted option
  (`aria-activedescendant`).
- **Closing on its own**: a press anywhere else (that whole press is kept from the page, as with a system list), the
  focus moving elsewhere, the window losing the focus, the select leaving the page or being disabled.
- **Following.** Each frame the list is placed again when its select moved (a scroll, a panel that fits itself late).
  A select that hides the moment its list opens (its row is shown only while the focus is inside it) keeps the
  place it had and its list stays. A select that was still shown after the list opened and is hidden later was
  hidden by the page (a switch from Chat to Setup), and its list goes with it (`SHOWN_FRAMES`).
- **While open** the select has no `title` (its tooltip would come up beside the list); it is put back on close.
- **While open** the select carries `data-select-open`. The shared stylesheet draws its focus ring from it, and a
  container that shows a select only while the focus is inside it keeps it shown with
  `:has(select[data-select-open])`.

## Nothing reaches the page

While a list is open, every key and every pointer event in the list is taken at `window` in the capture phase and
stopped there. This is why the list's own view has no handlers: a page's listeners on `document` (a dialog that
closes on Escape or saves on Enter, a panel that closes on a click outside itself, shortcuts) never hear what is
done in the list. The list's element is appended to `<body>` (or to the open `<dialog>` its select is in, where the
rest of the page is inert) and shown in the top layer with `popover="manual"`, so no z-index or `overflow` of the
page can cover or clip it.

The limit: the list is part of its document. In the shell window a page view is drawn above the shell's document,
so the shell installs with `covered` and a list keeps to the part of the window the page leaves free. A select in
the chrome with almost no free room around it (the page right below it) cannot use the list (see
`data-native-select` above). Settings, the
bookmark manager and the other shell modals collapse the page view and have the whole window.

## Methods

- `SelectMenu.install(doc = document, { covered })`: the document's instance. `covered` is for a document that
  something else is drawn over: a function returning that box `{ left, top, right, bottom }` in the document's
  coordinates, or null. The shell passes its page view's box, so a list in a docked panel opens away from the page.
- `takes(select)`, `open(select, { text })` (false when the select is not taken), `close({ refocus = true })`.
- `isOpen`, `select` (the select whose list is open, or null).
- `NATIVE`, `OPEN_ATTRIBUTE`, `TYPE_AHEAD_MS`.

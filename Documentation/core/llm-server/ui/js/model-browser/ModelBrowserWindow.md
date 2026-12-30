# ModelBrowserWindow

`core/llm-server/ui/js/model-browser/ModelBrowserWindow.js`

The window every model browser is: the base class of the Hugging Face search ([ModelSearch](../models/ModelSearch.md))
and the CivitAI browser ([CivitaiModal](../image-setup/CivitaiModal.md)). It is one
[ResonantView](../resonant/ResonantView.md) over an overlay, drawn from
[ModelBrowserMarkup](ModelBrowserMarkup.md), and it owns everything those windows do the same way. **A change here
changes every model browser**, which is the point: a new place to browse models extends this class and gets the lot.

## What the base does

- **Opens and closes.** `_show(state)` builds the overlay and view once, puts the window over every other modal
  ([ModalStack](../modal/ModalStack.md)`.raise`), and focuses the search box. `close()` hides it; the surround, the
  Close button and Escape call it. Escape closes only the window on top (`ModalStack.isTopmost`), so a dialog opened
  over a window, or a window opened over a dialog, close one at a time.
- **Minimises.** `minimize()` hides the window and puts a chip on the app window's bottom rail
  ([ModalDockClient](../modal/ModalDockClient.md)); `restore()` brings it back on top with everything as it was. The
  chip says `railTitle()`: the open model's name (`_openName()`), else "<title>: <query>", else the title. A page
  without a rail gets no Minimize button (`minimizable`).
- **Searches.** Typing in the box calls `search()` a moment after the last key (`static DEBOUNCE_MS`, 200 unless the
  browser says otherwise), Enter at once, a change of the order or "how far back" picker at once.
- **Routes the shared markup's handlers** to the browser: a row click to `select(itemId)`, a hover to
  `prefetch(itemId)`, the picker to `pickVariant(value)`, the page button to `openLink(url, true)`, a link in the card
  to `openLink(url, false)`, and the download bar's buttons to its [ModelBrowserDownload](ModelBrowserDownload.md).
- **Follows the downloads list** while open (`downloads`, a [DownloadsFollower](../models/DownloadsFollower.md)) and
  redraws the bar on every change (`syncDownload()`).
- **Starts another model at the top**: `_showPaneFromTheTop()` after a pane is set.
- `dispose()` takes a closed window apart; [ModelBrowserWindows](ModelBrowserWindows.md) calls it.

## What a browser gives

| Member | Is |
|---|---|
| `rootApi()` | the page's llmDiagAPI (`modalDock`, `downloads`) |
| `title` | the window's title |
| `_spec()` | `{ markup, templates, state, handlers }`: its shell (`ModelBrowserMarkup.shell`), its pane words (`ModelBrowserMarkup.panes`), the variables a fresh window starts with, the handlers of its own filters |
| `search()`, `select(itemId)`, `prefetch(itemId)`, `pickVariant(value)`, `openLink(url, fromPageButton)` | what the shared handlers lead to |
| `pick()` | what the download bar is about, or null |
| `markDownloaded(pick)` | the pick finished downloading here: mark its row |
| `_openName()` | the open model's name, for the chip |
| `this._download` | a `ModelBrowserDownload` made with the browser's download source |

Also for the browser: `view`, `isOpen()`, `minimized`, `settled()`, `setError(message)` (the shared error line),
`livePane()`, `liveBar()`, `_debounceSearch()`, `_cancelSearchTimer()`.

## Adding a model browser

1. Extend this class; give `_spec()` a shell from `ModelBrowserMarkup.shell({ title, placeholder, filters })`.
2. Build rows and the pane in the shared shapes (see ModelBrowserMarkup), in a data class of the browser's own.
3. Write a download source (see ModelBrowserDownload) and make `this._download` from it.
4. Open it through a `ModelBrowserWindows`.

## Changes (2026-12-30)

A third browser extends this class: [HfImageModal](../image-setup/HfImageModal.md), the Hugging Face side of the image search.

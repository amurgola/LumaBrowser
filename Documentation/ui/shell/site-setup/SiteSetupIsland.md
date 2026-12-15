# SiteSetupIsland

`ui/shell/site-setup/SiteSetupIsland.js`

The site-setup island: an add-on's offer to connect the site in the active tab
("Enable sync to Hub"), floating at the top centre of the page in the chrome
overlay's own `setup` layer. Main's
[SiteSetupService](../../../core/site-setup/SiteSetupService.md) decides what
each tab shows; only the active tab's is on screen. Opening the offer shows its
steps, Start carries them out, and the island then follows the run. Main window
only.

## Methods

- `new SiteSetupIsland({ store, bounds, contributors = null })`: `store` is the
  TabStore, `bounds` the [ViewBoundsReporter](../layout/ViewBoundsReporter.md)
  (where the page is drawn), `contributors` the TabMenuContributors.
- `size`: how many tabs have a state.
- `install()`: subscribes to `window.siteSetupAPI.onState`, registers the tab
  menu contributor, then `sync()`. Does nothing without the API.
- `onTabSwitched()`: renders the newly active tab's island from what is known,
  then `sync()`.
- `sync()`: asks main for the active tab's state
  (`siteSetupAPI.state(tabId)`): a window that just loaded has heard nothing.
- `current()`: the active tab's state, or `null` when there is none or its
  offer was dismissed.
- `render()`: shows `current()` through `chromeOverlayAPI.show` with the surface
  from [SiteSetupIslandSurface](SiteSetupIslandSurface.md), centred at the top of the
  page rectangle (`TOP_GAP` is 0: the island's own top margin sets it off from
  the toolbar), or hides the layer. The page's height is passed on as the room
  the plan card may use. The
  layer is hidden while the page rectangle is smaller than `MIN_PAGE_WIDTH` x
  `MIN_PAGE_HEIGHT` (360 x 200), which is the case while Settings or a dialog
  covers the page.
- `handleAction(payload)`: an overlay click
  ([OverlayActionRouter](../overlay/OverlayActionRouter.md)). `setup-open` and
  `setup-collapse` open and fold the plan locally; `setup-retry` closes the
  failed setup and opens the offer that comes back; `MAIN_ACTIONS` map
  `setup-start`, `setup-dismiss`, `setup-stop`, `setup-continue` and
  `setup-close` to `siteSetupAPI.act(tabId, action)`; `setup-submit` sends the
  box's text as `siteSetupAPI.act(tabId, 'submit', text)`, and nothing when
  the box is empty.
- `restore(tabId)`: brings a dismissed offer back, opened into its plan.

## Tab menu

For a tab whose offer was dismissed, the contributor adds one item to the tab's
right-click menu, labelled with the offer's label (action `site-setup-restore`),
which calls `restore(tabId)`.

## Why

- Tab content is a native WebContentsView, so nothing in the chrome's own DOM
  can float over the page. The chrome overlay's layers can, and the island
  takes a layer of its own (`setup`) so it does not fight the other overlays.
- The island re-renders when the page rectangle changes
  (`bounds.onChange`, wired in [ShellApp](../app/ShellApp.md)) so it follows a
  side panel opening or the window resizing.
- A dismissed offer must have a way back that is not a settings page: the tab's
  own menu is where the tab's other standing choices live.

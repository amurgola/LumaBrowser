# Dashboard renderer

`core/dashboard/ui/` (page: `dashboard.html`, served at `/dashboard-ui/dashboard.html`)

The Dashboard tab: a GridStack 12-column grid of live-artifact widgets plus a
dock listing every live module, and beside the grid one tab per full-area
page an extension contributes (`#dbTabs` in the head, the pages in
`#dbPages`; with none the strip stays hidden). Start with
[DashboardPage](js/DashboardPage.md).

For anything that shows the Dashboard elsewhere (a web mirror): pages arrive
in the `widgets.listLive` reply as `extensionPages: [{ pageId, extensionId,
id, title, url }]`, are loaded like extension widgets (`mount(root, host)`),
and use no IPC channel of their own; only `dashboardAPI.ext.call` and
`ext.onEvent`. The page's host adds `showPage` and `onShown`
([ExtensionWidgetHost](js/ExtensionWidgetHost.md)).

`css/dashboard-page.css` styles the strip like the Live/Edit control (a
neutral track, the selected tab raised) and hides the grid, the dock and the
Live/Edit control while a page shows (`#dbRoot.db-on-page`).

## Layout

The page has no body padding (it overrides `base.css`, which pads the body for
Setup's document page). `#dbRoot` is a two-column grid the window's full
height: the page (the head over the grid area, or over an extension's page)
and, in Edit, the dock rail, which runs from the window's top to its bottom
flush with the right edge, like the LLM tab's side panels. The content keeps a
gutter inside its own boxes (`--db-gutter`), so the grid area reaches the
window's edge or the rail and its scrollbar sits there.

The head is the 52px header row the LLM tab's Chat, Code and Setup share
([ModeToggle](../../llm-server/ui/js/mode/ModeToggle.md), "Where the slider
sits"): the title and the tabs are centered on the line 26px from the top,
and the Live/Edit control is `position: fixed` at `top: 11px; right: 18px`,
which centers its 30px on that line. The control keeps that place in both
modes, so the pointer is still on it after a switch. In Edit the rail opens
under it: the rail's head row (`.db-dock-head`) is the same 52px row and holds
only the "Widgets" title, leaving its right end to the control. Anything added
to that head row has to stay clear of the control (the rail is 264px, the
control takes the last 119px). Nothing else changes place on a switch: the
head has no Edit-only line (the "layout saves automatically" note is in the
rail's hint), so the cards stay where they are and only get narrower.

Checked live on 2026-12-16 on an isolated copy at 1400 by 827
(`tmp/dashboard-dock/shots.js` and `states.js`): the control at x 1281, y 11
in Live and in Edit, the first card at y 69 in both, the rail at x 1136 to the
window's right edge and 827 tall, no page overflow, a row dragged from the
rail onto the grid placed a card, and the empty grid's hint centered in the
grid area beside the rail.

At 640 px wide or less (a phone through the Network Sharing mirror, or a
narrow window; width only, no user-agent check, and nothing changes above
that width) the page is Live only and one column: the head tightens and
wraps (the title over the tabs), the Live/Edit control and the dock are
hidden, GridStack's absolute positions are
overridden so the cards stack in reading order
([DashboardGrid](js/DashboardGrid.md) `readingOrder`), and resize handles
are hidden. Each card is as tall as what it shows and is not a scroll area
of its own (its content box is no longer absolutely placed, its body no
longer scrolls), so a swipe always moves the page and never gets stuck in a
card; a widget's own sideways scrolling (the task board's lanes) still works.
No cap was needed for the Hub widgets: each shows a bounded page (the
activity feed pages by 100). The layout is never saved from there (nothing
moves). An empty grid shows [DashboardMode](js/DashboardMode.md)'s narrow hint
instead of opening Edit. Checked live on 2026-11-29 at 390 by 844 with touch
emulation on an isolated copy with the real Hub widgets
(`tmp/hub-people-phone.js`, screenshots `p1` to `p6`): cards 717, 154 and 816 px
tall with no inner vertical scroller, a touch swipe that started inside the
Agenda scrolled the page, and a sideways swipe on the board scrolled its
lanes and not the page.

## Loading

`dashboard.html` links the LLM tab's `/llm-ui/css/base.css`,
`luma-components.css` and `live-module.css`, GridStack's CSS, then the four
page stylesheets in order (`css/dashboard-page.css`, `dashboard-dock.css`,
`dashboard-cards.css`, `dashboard-tasks.css`, split from legacy
`css/dashboard.css` with identical rules). Classic scripts `/llm-ui/resonant.js`
and `/dashboard-ui/lib/gridstack/gridstack-all.js` run first, then the module
`js/entry.js`.

The modules import `core/llm-server/ui/js/...` by relative file path, which the
browser resolves to `/llm-server/ui/...`. The page carries an import map
`{ "imports": { "/llm-server/ui/": "/llm-ui/", "/llm-ui/core/llm-server/ui/": "/llm-ui/" } }`
so those URLs reach the gateway's `/llm-ui/` mount; no gateway route is needed.
The second entry is for extension widget and page files: served at
`/llm-ui/ext/<id>/<path>`, a file such as `extensions/<id>/ui/widgets/X.js`
imports a shared module by its file path
(`../../../../core/llm-server/ui/js/forms/FieldForm.js`), which the browser
resolves to `/llm-ui/core/llm-server/ui/...`. So a widget can use the shared
modules and templates, the [FieldForm](../../llm-server/ui/js/forms/FieldForm.md)
included, and gets the same module instance the page itself uses. A test
resolves every import through the map against the gateway mounts.

## Drawing

The page chrome is ResonantJs: [DashboardChrome](js/DashboardChrome.md) is a
view over `#dbRoot` (mode classes, the Live/Edit pill, the tab strip, the
empty hint and the page views), the dock is a view over
`#dbDock` ([WidgetDock](js/WidgetDock.md)), each grid card is its own view
([WidgetFrame](js/WidgetFrame.md)) and the schedule modal and its contents are
views ([DashboardModal](js/tasks/DashboardModal.md)). Elements other code
draws into are isolated with a bare `res-scope`: the GridStack grid, the dock,
each widget's `.cm-live-root` and each page view, so a redraw never touches a
widget's own DOM. GridStack still owns the grid items (the one allowed
exception), and [FatalNotice](js/FatalNotice.md) stays plain DOM because it
must work when `resonant.js` failed to load (that case now also shows "Dashboard
assets failed to load").

## Classes

| Class | Role |
|---|---|
| [DashboardPage](js/DashboardPage.md) | builds, wires and restores the page |
| [DashboardChrome](js/DashboardChrome.md) | the page chrome view (mode, tabs, hint, page views) |
| [DashboardGrid](js/DashboardGrid.md) | the GridStack wrapper |
| [WidgetCatalog](js/WidgetCatalog.md) | the live-module listing and hidden set |
| [WidgetDock](js/WidgetDock.md) | the dock rail |
| [WidgetCards](js/WidgetCards.md), [WidgetFrame](js/WidgetFrame.md) | the placed cards and one card's frame view |
| [WidgetMounts](js/WidgetMounts.md) | mounting live modules and extension widgets into cards |
| [ExtensionWidgetMount](js/ExtensionWidgetMount.md), [ExtensionWidgetHost](js/ExtensionWidgetHost.md) | importing an extension's widget module and the host it receives |
| [LayoutSaver](js/LayoutSaver.md) | debounced layout persistence |
| [DashboardMode](js/DashboardMode.md) | Live and Edit modes |
| [DashboardTabs](js/DashboardTabs.md) | the grid tab and the extension pages |
| [FatalNotice](js/FatalNotice.md) | the "Dashboard unavailable" page |
| [DashboardTasks](js/tasks/DashboardTasks.md) | scheduled-task facade |
| [TaskPanel](js/tasks/TaskPanel.md), [TaskForm](js/tasks/TaskForm.md), [TaskHistory](js/tasks/TaskHistory.md), [TaskBadges](js/tasks/TaskBadges.md), [DashboardModal](js/tasks/DashboardModal.md) | the schedule UI |

## Globals

Read: `window.dashboardAPI` (preload), `window.GridStack` (vendor),
`window.location`; `window.Resonant` through the shared mounter. Written: none.

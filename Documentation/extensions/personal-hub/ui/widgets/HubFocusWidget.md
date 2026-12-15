# HubFocusWidget

`extensions/personal-hub/ui/widgets/HubFocusWidget.js`

The Hub's focus widget (`manifest.dashboard.widgets` id `focus`): the way into the [focus page](../pages/HubFocusPage.md), not a second place to manage attention (P14 of the assistant spec). The full-screen focus session replaced the old select-only one, so the widget no longer lists what needs the user or the calendar, and shows no counts. Extends [HubWidgetBase](HubWidgetBase.md); reloads on `focus.changed`, `task.changed` and `board.changed`.

## Behaviour

- Loads `getFocus()` ([FocusService](../../focus/FocusService.md)`.get`) and uses only `now`, the task in hand.
- Drawn through its view (`MARKUP`, variables `hasTask`, `taskId`, `title`, `where`).
- Head: the title `Focus` and a gear button ([HubWidgetTemplates](HubWidgetTemplates.md)`.settingsButton`) that opens the Hub's settings panel on Contexts. `dispose()` closes the panel.
- With a task in hand (`.hub-focus-now`): its title and where it lives (source and list). Without one: `Nothing in focus. Pick one task and start a session.`.
- One action, `Open focus` (`.hub-focus-open-page`, the primary): `host.showPage('focus')`. When the page is not registered the error line says `The focus page is not installed.`.

## Host calls

`getFocus`, `showPage('focus')`; `settingsInvoke` through the settings panel.

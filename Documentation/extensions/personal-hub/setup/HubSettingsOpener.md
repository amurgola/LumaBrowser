# HubSettingsOpener

`extensions/personal-hub/setup/HubSettingsOpener.js`

Opens Settings > Hub at one of its sections (or one account's calendars) from
the main process, the way the
search palette reveals a setting: the window's chrome opens the page, unfolds
the section and highlights it.

## Methods

- `new HubSettingsOpener({ browser })`: `browser` is `context.browser`
  (`getMainWindow`), or `null` without a window.
- `open(selector)`: sends `tab-view:accelerator` with
  `{ action: 'palette-reveal', target: { surface: 'shell', tab: 'personal-hub', selector } }`
  to the main window. True when the window was told; false without a live
  window.
- `TRACKER_FORM` (`#ext-hub-tsAdd`): the ClickUp add form
  ([TaskSourcesSection](../ui/settings/TaskSourcesSection.md)).
- `CONNECTIONS` (`#ext-hub-connList`): the Connections list.
- `HubSettingsOpener.accountCalendars({ provider, partition, authUser })`: the
  selector of one account's calendar ticks under Connections,
  `[data-account="<provider>|<partition>|<authUser or ''>"]` (quotes and
  backslashes escaped), which [ConnectionsSection](../ui/settings/ConnectionsSection.md)
  marks with the same key. The reveal unfolds it, scrolls to it and focuses
  its first tick.

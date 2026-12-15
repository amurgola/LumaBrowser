# SettingsPage

`extensions/site-apis/ui/SettingsPage.js`

The settings page as one ResonantView over [settings.html](../settings.md): the summary, the New site API picker and
the `sites` list, one [SiteCard](SiteCard.md) row per site with its [EndpointRow](EndpointRow.md) rows. An endpoint's
open Run form is a [RunForm](RunForm.md) view of its own in the row's run slot.

## Methods

- `new SettingsPage(root, { invoke, reload, openBuilder, getPersistedTabs? })`; `getPersistedTabs` defaults to
  `window.tabAPI.getPersisted()` (the same list the strip's persisted-tabs button shows). A null root makes every
  method a no-op.
- `render(sites)`: sets the summary line (`StatusText.summary`) and the sites as keyed rows (site id, endpoint id),
  so a refresh updates the cards and rows in place instead of rebuilding them. The page keeps one
  [OpenEndpointDetails](OpenEndpointDetails.md) for its lifetime: an endpoint's open detail (Run form or run
  history) is restored on its new row, its RunForm lives on (or is mounted again with its last values and result
  when the definition changed), and an open run history is loaded again. Endpoints no longer listed are forgotten.
- `togglePicker()`: New site API lists the persisted tabs (title plus URL); picking one calls
  `openBuilder({ tabId })` and closes the picker; no persisted tabs shows how to persist one. `closePicker()`.
- `forms`: the live RunForms by endpoint id (tests).
- `SettingsPage.persistedTabs()`: the default tab source.

## Handlers

`newSite`, `closePicker`, `pickTab`, `openTab`, `editSite`, `deleteSite` (SiteCard actions), `copyTool`,
`deleteEndpoint` (EndpointRow actions), `toggleRun`, `toggleRuns`. A toggle flushes the view at once, so the Run
form is in the row when the click returns.

## Decisions

Every record field reaches the page through bindings (text), never through innerHTML.

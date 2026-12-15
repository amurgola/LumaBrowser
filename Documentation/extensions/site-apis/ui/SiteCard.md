# SiteCard

`extensions/site-apis/ui/SiteCard.js`

One site on the settings page, as the `sapiSite` template: name, origin, status pill (`StatusText.sitePill`: Signed
in / Signed out / Unknown, the statusNote as tooltip and as a line under the origin), the Open tab, Edit in chat and
Delete buttons, and the `endpoints` nested list of [EndpointRow](EndpointRow.md) rows (or "No endpoints yet").

## Members

- `SiteCard.CARD`, `SiteCard.TEMPLATES` (`sapiSite`, `sapiNoSites` and the endpoint and run templates).
- `SiteCard.row(site, endpoints)`: the keyed row a card is drawn from (`key: site.id`).
- `new SiteCard({ invoke, reload })`: the card actions, called by [SettingsPage](SettingsPage.md) handlers with the
  row.
- `showTab(row)`: `showSiteTab(row.id)`; on success closes the Settings modal (the tab is now in front), else alerts.
- `remove(row)`: `Dialogs.confirm` naming the endpoint count, then `deleteSite(row.id)` and `reload()`.
- Edit in chat is the page's `editSite` handler: `openBuilder({ siteId })`.

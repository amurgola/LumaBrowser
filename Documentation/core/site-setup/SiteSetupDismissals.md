# SiteSetupDismissals

`core/site-setup/SiteSetupDismissals.js`

The site-setup offers the user dismissed, kept in the settings db under
`core.siteSetup.dismissed` (an array of strings) so a dismissed offer stays
quiet across restarts. Extends
[SettingsValueStore](../database/SettingsValueStore.md); a missing or corrupt
stored value reads as no dismissals.

## Methods

- `new SiteSetupDismissals(db)`.
- `keyFor(offerId, tab)` (static): `"<offerId>|<partition>|<host>"`.
- `has(offerId, tab)`, `add(offerId, tab)`, `remove(offerId, tab)`: `tab` is
  `{ host, partition }` (a [SiteSetupTab](SiteSetupTab.md)).

## Why

A dismissal covers one offer on one site in one session (partition). The same
site signed in to a second account lives in another partition and is a
different thing to connect, so it is offered again. The offer comes back from
the tab's right-click menu ([SiteSetupIsland](../../ui/shell/site-setup/SiteSetupIsland.md)),
which calls `remove`.

# SiteSetupTab

`core/site-setup/SiteSetupTab.js`

What a site-setup offer is told about a tab. Only a web page in a regular
browsing tab that is on screen gets one.

## Methods

- `SiteSetupTab.of(entry)`: `{ id, url, host, partition, persisted }` from a
  TabEntry (or a look-alike), or `null`. `persisted` is the entry's
  `keepAlive`; `partition` is `''` when the entry names none. `null` for a
  missing entry, a hidden tab, a tab whose `isRegularBrowsing()` is false (app
  pages, agent tabs), a private tab (`isPrivate()`), and any address that is
  not `http:` or `https:`.
- `SiteSetupTab.hostOf(url)`: the lowercase host of a web address, `''` for
  anything else.

## Why

Offers and their `isBound` checks come from add-ons. Handing them this plain
snapshot instead of the TabEntry keeps the webContents and the rest of the tab
machinery out of their reach, and gives the service one place that decides
which tabs can be offered anything at all.

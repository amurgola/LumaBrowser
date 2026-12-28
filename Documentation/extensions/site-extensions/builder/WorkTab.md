# WorkTab

`extensions/site-extensions/builder/WorkTab.js`

`WorkTab.find(browser, { site, tabId })`: the tab a builder conversation works in, as `{ id, url, title }`: the
tab it was opened from while that still shows the site, else another tab the user has open on the site
([UserTabs](../runtime/UserTabs.md)), else null. The builder never opens a tab of its own: a site extension is
written on the page the user is looking at.

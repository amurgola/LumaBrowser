# UserTabs

`extensions/site-extensions/runtime/UserTabs.js`

`UserTabs.list(browser)`: the tabs the user browses, from `browser.getTabs()`: regular tabs (`kind` `user`),
without automation's silent ones. `[]` when the browser cannot say. Used by the
[PageInjector](PageInjector.md), [WorkTab](../builder/WorkTab.md) and the
[BuilderLauncher](../builder/BuilderLauncher.md).

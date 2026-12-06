# SiteSetupIpcHandlers

`core/site-setup/SiteSetupIpcHandlers.js`

IPC controller for the site-setup island. Routes only.

## Methods

- `new SiteSetupIpcHandlers({ service, getTabViewManager, ipc = ipcMain })`:
  `service` is the [SiteSetupService](SiteSetupService.md).
- `register()`:
  - `core.siteSetup.state(tabId)` -> `service.stateFor(Number(tabId))`.
  - `core.siteSetup.act(tabId, action, text)` ->
    `service.act(Number(tabId), action, text)` for an action in `ACTIONS`
    (`start`, `dismiss`, `restore`, `stop`, `continue`, `submit`, `close`),
    with the text cut to `TEXT_MAX` (4000) characters; anything else answers
    `{ success: false, error: 'Unknown action.' }`.
- `isChrome(sender)`: whether the sender is a window's chrome
  (`tvm.isChromeSender`).

The renderer reaches both through `window.siteSetupAPI`
([preload](../../preload.md)); state changes arrive on `site-setup:state`.

## Why

The channels answer only the browser chrome (a window's `index.html`), never a
tab or an extension page: starting a setup lets a model act in the user's tab.
Any other sender gets `{ success: false, error: 'Not available here.' }`.

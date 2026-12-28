# TabControl

`core/browser/tab-manager/TabControl.js`

Tab lifecycle for the automation layer and the `updateTab` actions, in the service envelope.

## Methods

- `new TabControl(tabViewManager)`.
- `getAllTabs({ includeSilent })` -> `{ success, tabs }`; `createTab(url, options)` -> `{ success, tab }`;
  `getConsoleLogs(tabId, options)` -> `{ success, data }`. A throw becomes `{ success: false, error }`.
- `update(page, { type, payload })`: `navigate` (TabViewManager `navigate`), `refresh` (`reload`),
  `executeJs` (`{ success, data: { result } }`), `executeJsNow` (the same reply; see below), `activate` (`{ success, data: { activeTabId } }`;
  `Silent tabs cannot be activated` or `Failed to activate tab`). Other types: `Unknown action type: <type>`.

## Why

Activation brings the tab to the visible surface, which screenshot and scroll depend on; silent tabs have none.

## executeJsNow

`webContents.executeJavaScript` waits for a loading page to finish before it runs anything. `executeJsNow` calls
the main frame's own `executeJavaScript`, which runs in the document as it is now. A script that must be there
from the start of a page (a site extension's CSS and its `DOMContentLoaded` hook) uses it right after the
navigation commits. Like any call into a page, it never answers when the page navigates away first: the caller
sets its own time limit.

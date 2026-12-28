# BrowserService

`core/browser/BrowserService.js`

The browser API extensions receive as `context.browser`. Extensions go through
this class, never the TabManager directly.

## Methods

Tab operations, each a straight delegation to the TabManager (all async):

- `getTabs(options)` -> `getAllTabs`; `createTab(url, options)`; `closeTab(tabId)`
- `navigate(tabId, url)`, `refresh(tabId)`, `executeJs(tabId, code)` -> `updateTab`
  with `{ type: 'navigate' | 'refresh' | 'executeJs', payload }`
- `executeJsNow(tabId, code)` -> `updateTab` with `{ type: 'executeJsNow', payload }`: runs in the document as it
  is now, where `executeJs` waits for a loading page to finish ([TabControl](tab-manager/TabControl.md)). For a
  script that must be in a page from its start; the call never answers if the page navigates away first
- `waitForLoad(tabId, timeoutMs)`; `getSource` -> `getTabSource`; `screenshot` -> `screenshotTab`
- `click` -> `clickElement`; `clickAt` (trusted click at a viewport point); `fill` -> `fillForm`
- `clickUntil(tabId, options, run)` (the click loop; `run.shouldStop()` ends it with the caller's run)
- `observePage(tabId, options)` (numbered element digest that tags `data-luma-ref`;
  `options.selector` lists only one part of the page)
- `typeInto`; `waitFor` -> `waitForElement`; `scroll` -> `scrollPage`; `pressKey`
- `getElement`, `getTable`, `getConsoleLogs`, `handleDialog`, `extractData`
- `selectOption`, `setDate`, `setSlider`, `collectList`, `checkSelectors`

Visual grounding:

- `setVisualGrounding(service)` wires the grounding service (it is constructed after this one).
- `hasVisualGrounding()` is true when a grounding model is routed and available.
- `locate(tabId, options)` asks the grounding service to find a described element;
  `options.click` routes to `clickDescribed` instead. Without a service it returns
  `{ success: false, error: 'Visual grounding is not available' }`.

Registries and events:

- `attachCDP(extensionId, listener)` registers a CDP listener and returns a detach function.
- `getAllCDPListeners()` returns every registered listener, flattened across extensions.
- `registerWebviewPreload(extensionId, scriptPath)` / `getWebviewPreloads()` (a Map; last registration per extension wins).
- `onTabNavigated(cb)`, `onTabCreated(cb)`, `onTabClosed(cb)`, `onWebviewAttached(cb)`
  each return an unsubscribe function.
- `emit(event, ...args)` is called by the shell (main.js forwards TabViewManager
  events). A throwing listener is logged and does not stop the others.
- `reportSignInNeeded(tabId, { reporter, reason })` and `clearSignInNeeded(tabId, reporter)`: an
  extension that finds a persisted tab signed out flags it, and withdraws its flag once the session is
  back. They go to the TabViewManager behind the TabManager ([SignInFlags](tab-view/SignInFlags.md));
  the strip's persisted-tabs button is red while any flag stands. Used by the Hub's ConnectionMonitor
  and Site APIs' SignedOutTabFlag.
- `getTabManager()`, `getNetworkInterceptor()`, `getMainWindow()` are escape hatches
  for legacy callers.
- `BrowserService.EVENTS` lists the four event names.

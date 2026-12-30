# TabSurfaces

`app/browser/TabSurfaces.js`

Builds the window's tab layer and the views stacked over it.

## Methods

- `new TabSurfaces(ctx, { log? })`.
- `build(win)` sets on the context:
  - `tabViewManager` ([TabViewManager](../../core/browser/TabViewManager.md))
    with the tab preload bundle (`_bundleTabPreload()`: [PreloadBundle](../../core/browser/tab-preload/PreloadBundle.md)
    joins `<root>/webview-preload.js` (`TAB_PRELOAD`) and its local requires into
    `<data dir>/preload/tab-preload.js` (`TAB_PRELOAD_BUNDLE`) on every boot, because
    web tabs are sandboxed and a sandboxed preload can require only `electron`; an
    edit to any preload module applies on the next start), the network interceptor, Chrome
    extensions, adblocker, db and favicon cache; `tabManager` over it; `vaultService.attachTabs` so the
    password manager hears each tab's preload; `chromeExtensionService.bridge.attachTabs` so Chrome
    extensions get tab queries, tab events and toolbar badges
    ([ShimBridge](../../core/chrome-extensions/bridge/ShimBridge.md)); `siteSetupService.attachTabs` so the
    site-setup island judges a tab when it navigates and forgets it when it closes
    ([SiteSetupService](../../core/site-setup/SiteSetupService.md));
  - favicon updates relayed to the shell as `tab-view:favicon`;
  - `chromeOverlay` ([ChromeOverlay](../../core/browser/ChromeOverlay.md)), re-raised
    on `tabSwitched` and when the tab preview raises; it accepts popup requests from
    every sender except a detached window's chrome, which has its own overlay;
  - `tabPreviewManager` (published `__lumaTabPreview`), and `codePreviewManager`, a second
    [TabPreviewManager](../../core/browser/TabPreviewManager.md) on the `code-preview` channel for the Code
    surface's live preview (the page at its own size, no frames, always on);
  - `onDemandOverlay` ([OnDemandOverlay](../../core/on-demand/OnDemandOverlay.md),
    published `__lumaOnDemand`) with the chat router, `ChatModeRegistry.shared`,
    the preview and [VoiceReadiness](VoiceReadiness.md) for its mic and speaker;
  - `wakeWord`, the wake word ([WakeWordFeature](../../core/wake-word/WakeWordFeature.md), published
    `__lumaWakeWord`) on that overlay, with the same voice readiness;
  - and attaches the LLM server and the dashboard to the tab manager.

## Downloads list (2026-12-23)

`_buildTabs` hands the app's `downloadCenter` to the TabViewManager, which attaches the browser's own downloads to it.

`httpAuthPrompts.attachTabs` follows the tabs for the HTTP sign-in prompt
([HttpAuthPrompts](../../core/browser/http-auth/HttpAuthPrompts.md)).

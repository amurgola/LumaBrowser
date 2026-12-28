# AgentToolExecutor

`core/llm-server/agent/AgentToolExecutor.js`

Executes one agent tool call on the working tab.

## Methods

- `new AgentToolExecutor({ browserTools, browserService, screenshotVision,
  wait, onWorkTab })`. `wait(ms)` defaults to a real timer (tests pass a no-op).
  `onWorkTab(tabId)` (the run's own hook, see [WorkTab](WorkTab.md)) is called
  when a browser tool (one that takes a `tabId`) acts on a tab the model opened
  with `create_tab` in this run, so the chat's live preview follows the agent
  there. Opening the tab announces nothing, and neither does a call on a tab the
  run did not open. A throwing hook is ignored.
- `execute(tool, params, defaultTabId)` never throws; a failure is
  `{ success: false, error }`.

## Routing

- Missing params become `{}`. The lazy sentinel (-1) and a missing `tabId` map
  to `defaultTabId`, which is folded back into params when it is a real id.
- `navigate`: on success waits 1500 ms, waits out an interstitial
  ([InterstitialWait](InterstitialWait.md)`.settle`; `options.interstitialWait`
  is a test seam), then attaches the element digest
  ([TabLookup](TabLookup.md)`.attachDigest`). A waited-out interstitial sets
  `result.note` to "The page asked to wait; after Ns it moved on by itself to
  <url>. The elements below are that page."; one that never moved sets
  `InterstitialWait.STILL_WAITING_NOTE`. Skipped without `browserService.executeJs`.
- `create_tab` with a url: same, on the new tab. Every successful `create_tab`
  records the new tab's id (`result.data.id`); `openedTabIds` answers a copy,
  oldest first. [AgentRun](AgentRun.md) puts it on the run result so
  [BridgeRun](../chat/bridge/BridgeRun.md) can close those tabs after a
  background run (ISSUES.md 23: nothing recorded them, so each scheduled task
  run that opened one left it in the strip).
- `click`, `type`, `click_at`, `locate`: on a URL change, wait 800 ms, wait out
  an interstitial the same way, and attach the new page's digest (the old
  page's refs died with it).
- `screenshot`: on a vision run with pixels, `{ message: SCREENSHOT_ATTACHED +
  size + marks, imageBase64, mimeType }`; otherwise the explicit
  "pixels are NOT visible" message.
- Anything else goes straight to `browserTools.executeTool(tool, params, browserService)`.

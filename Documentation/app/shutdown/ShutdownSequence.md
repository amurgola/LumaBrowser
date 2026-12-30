# ShutdownSequence

`app/shutdown/ShutdownSequence.js`

The orderly shutdown of everything the app owns.

## Methods

- `new ShutdownSequence(ctx, { log? })`.
- `run()`:
  1. stop the artifact-task and scheduled-task schedulers, the trigger runner,
     the folder watches, the page-change and notification sources, and Web Push
     (`webPushService.dispose()`: its connection and delivery helpers) (each isolated);
  2. `await extensionManager.deactivate()`;
  3. `_storeSecrets()`: waits for `vaultService.store.idle()`,
     `triggerSecrets.idle()` and `webPushService.idle()` (each quietly), so a password or secret changed in
     the last moment before quitting reaches the database
     ([VaultStore](../../core/vault/VaultStore.md),
     [TriggerSecrets](../../core/llm-server/chat/triggers/TriggerSecrets.md));
  4. `networkInterceptor.detachAll()`;
  5. the model servers: LLM (`shutdown`, which also unpins its RAM and stops the
     group router), image (`shutdown`), the image RAM pin, music, speech-to-text,
     text-to-speech, grounding, desktop control. LLM, image and music failures
     warn `<service>.shutdown failed:`; the rest are quiet;
  6. sharing host, sharing client, the local API, then `await restGateway.stop()`;
  7. `_clearBrowsingData()`: when [ClearOnExit](../../core/browser-data/ClearOnExit.md) owes a clear, close the tabs
     (an open page would write new cookies behind it) and clear. It has until `CLEAR_DEADLINE_MS` (4 s) after the
     sequence began, inside AppLifecycle's 5 s, so it never raises the hung-shutdown dialog by itself; what does not
     fit is done at the next start. Last, so a hung shutdown the user keeps open has closed and cleared nothing.

The window is not destroyed here: `app.exit` handles it, and destroying it would
fire `window-all-closed` and re-enter `before-quit`.

## Why

A child left running keeps its VRAM until the OS reaps the orphan. The image RAM
pin is released here, not in `ImageServerService.shutdown`, because that method
is also the chat router's mid-session VRAM reclaim, which must keep the pinned
page cache.

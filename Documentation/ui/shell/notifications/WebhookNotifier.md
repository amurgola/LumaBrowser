# WebhookNotifier

`ui/shell/notifications/WebhookNotifier.js`

The fallback `window.handleNotification` (log, then forward when a webhook URL is known) and `window.updateWebhookStatus`, until notification-interceptor takes over.

## Methods

- `install()`, `handle(data, tabId)`, `updateStatus(url)` (keeps the URL; `''` stops forwarding), `webhookUrl`.

It draws nothing. The hidden `#webhookStatus` / `#webhookStatusText` stubs it used to write were removed from `index.html` (nothing read them).

## Globals

Reads `window.electronAPI.onSettingsLoaded`, `forwardNotification`.

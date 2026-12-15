# WebhookStep

`core/shell/ui/wizard/steps/WebhookStep.js` (ES module)

The Webhook step: where intercepted notifications are POSTed, with a test send. Drawn as the `webhook` section: the
URL box (`#setupWebhook`) writes `state.webhookUrl` as it is typed; the test button and status line are bound values.

## Methods

- `enter()`: reads the saved URL once (only when notification-interceptor is among the choices) unless one was typed.
- `render()`. Send test notification ("Sending…" while busy) prefers `electronAPI.testWebhookDirect` (the extension
  handler only exists after Finish) over `testWebhook`; the result ("Webhook responded N.", or the error) lands in the
  section's status line.

## Globals

Reads `window.electronAPI` (getWebhookUrl, testWebhookDirect, testWebhook).

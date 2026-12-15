# AutomationSection

`extensions/personal-hub/ui/settings/AutomationSection.js`

The Hub settings tab's automation access: the inbound base URL and bearer
token an automation (n8n) uses to push activity items and enrich them, with
Copy and Rotate, and the two example payloads.

## Behaviour

- `load()` calls `getInboundInfo` -> `{ token, baseUrl, queueUrl, enrichUrl,
  oauthCallbackUrl }`, fills the key/value rows (Base URL, Activity, Enrich,
  Token) and hands the info to
  `onInfo` (the tab passes the OAuth callback URL to the calendar section).
- Copy writes the token to the clipboard and flashes `Copied`
  ([SavedBadge](../../../ui-kit/ui/SavedBadge.md)); Rotate confirms
  (`Rotate the token? Every automation using the old one must be updated.`)
  then calls `rotateInboundToken` and shows the new token.
- The examples: `QUEUE_EXAMPLE` for `POST <queueUrl>` (`app`, `threadKey`,
  `title`, `summary`, `priority`, `participants`, `url`, `labels`, the
  optional `kind`: chat, mail, calendar, task or other, read from the app
  when left out, `body`), titled `Example: push an activity item`, and
  `ENRICH_EXAMPLE` for `POST <enrichUrl>` (`id` or `app` + `threadKey`,
  `summary`, `priority`, `labels`, `context`, `taskId`), titled
  `Example: enrich an item`, both with
  `Authorization: Bearer <token>`. The help notes that the Notifications tab's
  webhook keeps forwarding every intercepted notification to the automation.

## How it is drawn

A ResonantJs view on the host `html()` returns (`#ext-hub-autoSection`): the three addresses (`#ext-hub-autoBase`, `#ext-hub-autoQueue`, `#ext-hub-autoEnrich`) and the token field (`#ext-hub-autoToken`) are bound to its state; Copy copies the token from the state. The examples are fixed markup, escaped once.

## IPC

`getInboundInfo`, `rotateInboundToken`.

## Globals

`navigator.clipboard`.

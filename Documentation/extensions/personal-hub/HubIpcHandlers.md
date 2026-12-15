# HubIpcHandlers

`extensions/personal-hub/HubIpcHandlers.js`

Controller of the Hub's settings: every `ext.personal-hub.<channel>`
routes to the public API and replies `{ success: true, ...payload }` or
`{ success: false, error }` (IpcEnvelope). The same handlers answer two
callers: the settings tab over IPC, and the Dashboard's settings panel
([HubSettingsPanel](ui/widgets/HubSettingsPanel.md)) through the public
API's `settingsInvoke`, which may only use the channels in `PANEL_CHANNELS`.

## Methods (static)

- `register(ipc, api, { openUrl? })` -> the handler table
  (`{ channel: enveloped handler(event, ...args) }`): registers every
  channel on `ipc` and returns the table, so the same handlers can answer
  the Dashboard. `api` is the extension's public API; `openUrl(url)` opens
  a tab.
- `PANEL_CHANNELS`: the channels the Dashboard's settings panel may call:
  `listContexts`, `saveContexts`, `listContextChoices`, `summaryStatus`,
  `setSummariesEnabled`, `setSummarySources`, `summarizeNow`, `listSummaryModels`,
  `setSummaryModel`, `listContacts`, `mergeContacts`,
  `splitContactIdentity`, `renameContact`, `keepContactsApart`,
  `saveContactProfile`, `learnContact`, `resolveContactSuggestion`. Not `assistant`: `settingsInvoke` runs for
  remote devices and that channel serves the assistant's setup tier (the local panel calls `assistantSetup`).
- `async invoke(table, channel, args)`: one settings call from the
  Dashboard. It runs the same enveloped handler as the IPC channel (with a
  `null` event and `args` spread; anything but an array counts as no
  arguments), so the reply has the same shape. A channel outside
  `PANEL_CHANNELS`, or one with no handler, answers
  `{ success: false, error: '"<channel>" is not available from the
  Dashboard.' }` instead of running.

## Channels

| Channel | Reply |
|---|---|
| `listCalendarSources` | `{ sources }` |
| `addCalendarSource(input)`, `updateCalendarSource(id, patch)` | `{ source }` |
| `removeCalendarSource(id)` | `{ removed }` |
| `startOAuth(sourceId)` | `{ url }`; the sign-in tab is opened through `openUrl` |
| `listTaskSources` | `{ sources, held }`; `held` is `{ accountId, account, heldAt }` while a token taken from the user's ClickUp tab waits for its lists, else `null` ([HeldToken](board/HeldToken.md)) |
| `discardHeldTaskToken` | `{ discarded }`; the waiting token is forgotten |
| `addTaskSource(input)`, `updateTaskSource(id, patch)` | `{ source }` |
| `removeTaskSource(id)` | `{ removed }` |
| `resetStatusLinks(sourceId)` | `{ source }`; the source's status links are forgotten |
| `discoverTaskSource({ sourceId?, token?, held? })` | the discovery tree (`held: true` uses the waiting token) |
| `listColumns`, `saveColumns(columns)` | `{ columns }` |
| `syncNow(opts)` | `{ results }` (a refused sync is an error) |
| `syncStatus` | `{ status }` |
| `getInboundInfo` | `{ token, baseUrl, queueUrl, enrichUrl, oauthCallbackUrl }` |
| `rotateInboundToken` | `{ token }` |
| `listConnections` | `{ checkedAt, connections }` |
| `checkConnections` | `{ checkedAt, connections }` after a full check |
| `showConnectionTab(key)` | `{}`; the connection's tab comes forward |
| `openSignInTab('google' \| 'microsoft')` | `{ tabId, partition }` of the new persisted tab |
| `openCalendarSetup('google')` | `{ tabId }` of the calendar site's tab now in front (its setup offer takes over there) |
| `listAccountCalendars` | `{ accounts }` |
| `setAccountCalendar(input)` | `{ accounts }` after adding or removing the calendar |
| `listContexts`, `saveContexts(contexts)` | `{ contexts }` |
| `listContextChoices` | `{ tabs, calendars, trackers }`, each `[{ value, label }]`: what can be ticked into a context |
| `listContacts({ query?, limit? })` | `{ contacts, suggestions, kinds }`: the people the Hub has seen (each with its profile), the pairs that may be one person, and the form of each kind of contact |
| `mergeContacts(intoId, fromId)`, `splitContactIdentity(identityId)`, `renameContact(id, name)` | `{ contact }` |
| `keepContactsApart(aId, bId)` | `{ kept }`; the pair is not suggested again |
| `saveContactProfile(id, patch)` | `{ contact }`; a missing patch is `{}` |
| `learnContact(id)` | `{ contact, read, added }`: the Hub's model read the contact's messages and `added` suggestions wait on it |
| `resolveContactSuggestion(id, suggestionId, accept)` | `{ contact }`; `accept` is read as a boolean, false dismisses |
| `summaryStatus`, `setSummariesEnabled(enabled)` | `{ status }` |
| `setSummarySources(on)` | `{ status }`; whether the model may ask for an item to be opened and read at its source |
| `listSummaryModels` | `{ models, chosen }`: `[{ value, label }]` with `value` as `<providerId>::<modelId>`, and the summariser slot's current pick (`''` when none) |
| `setSummaryModel(value)` | `{ status }`; `''` goes back to the app's active provider |
| `summarizeNow({ force? })` | `{ result: { written, failed, skipped }, status }` |
| `assistant(name, args)` | the focus assistant's [AssistantDoor](assistant/AssistantDoor.md), both tiers (`api.assistantSetup`), settings tab only: `{ success: true, result }` or `{ success: false, error }` with the door's refusal |

`listContextChoices` is built here from the public API: one tab entry per
signed-in session (the `tab` rows of `listConnections()`, one per partition,
labelled by the connection's name, title or app), every calendar source and
every task source by id and label. These are the values a context's
`partition`, `calendar` and `tasks` rules hold
([ContextsSection](ui/settings/ContextsSection.md)). The contact channels
serve [PeopleSection](ui/settings/PeopleSection.md), the summary channels
[SummarySection](ui/settings/SummarySection.md).

## Why one table

The summaries, contexts and people sections are shown in Settings > Hub and
in the Dashboard's settings panel. Both reach the very same handlers, so a
section behaves the same wherever it is shown and there is no second set of
reply shapes to keep in step. The list keeps the Dashboard to what shapes
the distilled view: everything that sets up an account (calendars,
trackers, sign-ins, the automation token) stays with the settings tab.

## Why the sign-in opens a tab

The OAuth consent page runs in a real browser tab (cookies, passkeys, the
account picker) and redirects to the gateway's loopback callback; the renderer
only needs to tell the user to finish there.

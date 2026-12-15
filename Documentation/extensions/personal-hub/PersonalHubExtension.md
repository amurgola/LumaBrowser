# PersonalHubExtension

`extensions/personal-hub/PersonalHubExtension.js`

Main-process side of the Hub: one place for the user's calendars (Google,
Microsoft 365 and ICS feeds), the activity feed built from intercepted
notifications of every kind (enriched by an automation such as n8n), and a
unified task board synced with ClickUp. On top of those sits the distilled
view for someone working across many companies: contexts everything is
filed under, one activity summary card per context, a focus view of the
task in hand and the little that needs the user, a memory of the people who
reach them, and conversation snapshots read from their own signed-in tabs
when a one-line notification is not enough. Agents reach it through the
`hub_*` tools, the Dashboard through its four widgets, live modules through
`luma.ext('personal-hub')`, and automations through `/api/hub`.

## Methods

- `new PersonalHubExtension(overrides?)`: test overrides `{ fetchImpl, broadcast, secrets, now, getCookies, alert, sleep, llm, readClipboard, assistant }`
  (`llm` stands in for `context.llm`, the app's LLM service; `readClipboard()` stands in for Electron's
  clipboard in the ClickUp token reader; `assistant` is `{ seams, relayGates, log, sharing }` for the
  [AssistantRuntime](assistant/AssistantRuntime.md): `relayGates` replaces core's
  [RawRelayGate](../../core/network-sharing/host/events/RawRelayGate.md) (null for none), `sharing()` the
  `global.__lumaSharingHostService` lookup).
- `activate(context)`: [HubSchema](HubSchema.md)`.ensure(context.db)`; builds
  the repositories, a [TriggerSecrets](../../core/llm-server/chat/triggers/TriggerSecrets.md)
  store over the raw database (ids namespaced `hub:cal:*` and `hub:task:*`),
  [CalendarService](calendar/CalendarService.md) with the ICS, signed-in
  Google session (cookies read through
  [SessionCookies](calendar/session/SessionCookies.md)), Microsoft read through
  a persisted Teams or Outlook tab
  ([MicrosoftSessionCalendarProvider](calendar/providers/MicrosoftSessionCalendarProvider.md)),
  Google OAuth and Microsoft OAuth providers and the OAuth flow,
  the connections layer over `context.browser` ([SessionTabs](connections/SessionTabs.md),
  [GoogleAccounts](connections/GoogleAccounts.md),
  [MicrosoftAccounts](connections/MicrosoftAccounts.md),
  [ConnectionMonitor](connections/ConnectionMonitor.md) with a
  [DesktopAlert](connections/DesktopAlert.md),
  [AccountCalendars](connections/AccountCalendars.md)), [InboxService](inbox/InboxService.md),
  [BoardService](board/BoardService.md) with the ClickUp provider and a
  [HeldToken](board/HeldToken.md), a [TrackerAccounts](board/TrackerAccounts.md) over them
  (handed to the facade as `trackerAccounts`),
  [HubSyncScheduler](sync/HubSyncScheduler.md), [InboundToken](InboundToken.md),
  an [AffiliationService](contacts/AffiliationService.md) and a
  [ContactMerge](contacts/ContactMerge.md), the
  [ContactService](contacts/ContactService.md) over them (given `now`),
  [ContextService](context/ContextService.md) (built after the contact
  service and given it as `people`, so the person and the address they
  wrote from can file what they send directly), `_peopleParts` (a
  [RelationService](contacts/RelationService.md), a
  [ContactGraph](contacts/ContactGraph.md), a
  [ContactDetail](contacts/ContactDetail.md) and a
  [TimelineService](timeline/TimelineService.md) over the calendar
  service, handed to the facade as `people` for the Dashboard's People
  page), then `_refit` and `_seedContacts` over the stored
  feed, one [SnapshotRepository](snapshot/SnapshotRepository.md)
  shared by the [ConversationReader](snapshot/ConversationReader.md) and the
  [ContactProfiler](contacts/ContactProfiler.md) (over the contact service,
  the inbox and the LLM service), one
  [ConversationLocator](snapshot/ConversationLocator.md) (over the session
  tabs, with a [SlackSidebar](snapshot/SlackSidebar.md), a
  [TeamsSidebar](snapshot/TeamsSidebar.md) and a
  [DiscordSidebar](snapshot/DiscordSidebar.md) over the tabs,
  `context.browser` and the extension's database) shared by the
  reader and the [ConversationOpener](snapshot/ConversationOpener.md) (both
  over `context.browser`),
  [ActivitySummarizer](summary/ActivitySummarizer.md) (over `context.llm`,
  or `null` without one, with the reader as `reader`, the contact service
  as `people` and a [CalendarEvidence](summary/CalendarEvidence.md) over the
  calendar service as `meetings`), [FocusService](focus/FocusService.md)
  and the [HubService](HubService.md) facade (given `contacts`, `profiler`,
  `reader`, `opener` and `people` too). The calendar service is given the
  extension's clock (`now`, as milliseconds), so a test's clock reaches the
  sync window. `activate` awaits `secrets.open()` so the stored tokens are decrypted into memory
  before the schedulers start and the first sync asks for one; subscribes to
  `context.extensions['notification-interceptor'].onIngest` so every
  intercepted notification lands in the activity feed, together with the
  persisted tab that raised it (`_tabOf`); registers
  [HubIpcHandlers](HubIpcHandlers.md) and keeps the handler table it
  returns, adding `api.settingsInvoke(channel, args)`
  (`HubIpcHandlers.invoke` over that table), so the Dashboard's settings
  panel reaches the same handlers as the settings tab for the channels it
  may use; starts the master tick and the connection monitor; resolves the
  public API.
- `deactivate()`: stops the tick, the monitor and the summariser's pending
  timer, drops the notification subscription, and awaits `secrets.idle()` so a
  token saved a moment ago reaches the database.
- `getApi()`: the public API, or null while inactive.
- `static _tabOf(notification, tabs)`: `{ partition, title, url }` of the
  persisted tab a notification names by `tabId`
  ([SessionTabs](connections/SessionTabs.md)`.persisted()`), or `null`. The
  partition is stored with the notification, which is what lets a context's
  tab rule file the item.
- `static _observe(threadId, notificationId, { inbox, contexts, contacts, assistant })`:
  whoever sent the notification that just reached a feed item is remembered
  as a person, and the notification goes to the focus assistant. It reads the item, takes the notification of
  that id (else the newest), files the item with that notification as its last one
  ([ContextService](context/ContextService.md)`.forItem`, so the context is
  the one the feed shows the item under) and calls `contacts.observe({ app,
  sender, contextId, at })` (`_noteSender`; a notification with no sender has no contact). Then, also with no
  sender, `assistant.fromNotification({ notification, thread, contextId, contactId })` (a no-op while the
  assistant is off). Never throws (a failure is logged): the feed must not depend on it.
- `_assistantRuntime(context, parts)`: the [AssistantRuntime](assistant/AssistantRuntime.md) over the Hub's parts
  (contexts, contacts and their rows, affiliations, relations, board and its task rows, sources, secrets,
  calendar, browser, tabs, conversation locator, `feedItem`, `readSource` and `readsMail` (the service's
  `snapshotThread` and `readsMail`, for reading a message at its source), `setFocusTask`, `fetch`, the Hub's `announce` (the
  task store's `task.changed`, so the board widget redraws for a task the assistant makes), `mcp()` reading
  `context.extensions['mcp-connector']`, `sharing()`). It builds nothing until started; `activate` starts it
  (it runs only when its settings say on) and `deactivate` stops it.
- `static _refit({ db, inbox, contexts, contacts, contactRows })`: once
  after the rules that read a notification changed, the stored feed is read
  again with them and the people memory is put right. It runs when the
  setting `feed.rules` (`FEED_RULES_KEY`, 1 when never set) is below
  `FEED_RULES` = 3 (raised for the Discord rule, 2026-11-23): [InboxService](inbox/InboxService.md)`.reclassify()`,
  then [ContactTidy](contacts/ContactTidy.md)`.run(changed, { contextOf })`
  with `contextOf` resolving a notification's url, partition, host, sender
  and app (`ContextService.resolve`), then the setting is raised to
  `FEED_RULES`. Never throws: a failure is logged and the setting stays, so
  the pass is tried again at the next start. `FEED_RULES` is to be raised
  whenever [NotificationClassifier](inbox/NotificationClassifier.md) reads
  a sender or a title differently.
- `static _seedContacts({ inbox, contexts, contacts })`: the first time
  (while there is no contact), the people memory is filled from the
  notification log already kept: the newest `BACKFILL_NOTIFICATIONS` = 3000
  notifications, oldest first, each sender filed under the context its
  notification resolves to, through `contacts.backfill`. Never throws.

## Events

Every service is given one `emit(type, payload)`. It announces the change to
the renderers through [HubBroadcast](HubBroadcast.md), and a `thread.changed`
also does two things. When its reason is `notification` or `pushed` (a new
notification reached an item) the sender is noted through
`_observe(payload.threadId, payload.notificationId, ...)`. Then the
summariser's `schedule()` is called, so any change to the feed (a
notification, a dismissal, an enrichment) asks for fresh summaries after the
debounce. A `board.changed` (a tracker added, changed or removed, a token held
or discarded), a `calendar.changed` (a calendar added, changed or removed) and a
`connection.changed` (an account read or lost) also call
[HubSiteSetups](setup/HubSiteSetups.md)`.refresh()` (`SETUP_EVENTS`), so open
ClickUp, Google Calendar and Outlook tabs are judged again for their setup offers. Every change also goes to the
focus assistant (`AssistantRuntime.hubChanged`, see [HubChangeFlow](assistant/HubChangeFlow.md)), and the
assistant's own bus events reach the renderers on the same broadcast as `assistant.<EventName>`. The distilled view's own types are `context.changed`,
`summary.changed`, `focus.changed` and `contact.changed`.

## Public API

Every public HubService method under its own name (the manifest's
`dashboard.api` list names the subset the Dashboard and live modules may call),
plus `inboundToken()` (the InboundToken), `inboundInfo()` (`{ token, baseUrl,
queueUrl, enrichUrl, oauthCallbackUrl }`), `setGatewayBaseUrl(url)` (called by
`routes.js` once the gateway is mounted; the OAuth redirect URI derives from it),
`getGatewayBaseUrl()` and `settingsInvoke(channel, args)` (one settings call
from the Dashboard's settings panel, answered with the settings tab's reply
envelope; see [HubIpcHandlers](HubIpcHandlers.md)`.invoke`), `assistant(name, args)` (the focus assistant's
[AssistantDoor](assistant/AssistantDoor.md) everyday tier, unwrapped: the result or a thrown refusal; Dashboard pages
and widgets, remote devices too), `assistantSetup(name, args)` (both tiers: the settings tab's IPC channel and the
local Dashboard's settings; refused for remote devices) and
`assistantSignalIntake()` (the report route's and `hub_report_signal`'s intake). Before the routes
mount, `http://127.0.0.1:3000` is assumed.

## Entry files

- `main.js`: `{ activate, deactivate, getApi }` delegating to one instance.
- `mcp-tools.js`: `{ tools, handler }` through [HubTools](HubTools.md).
- `routes.js`: mounts [HubRoutes](HubRoutes.md) and reports the gateway base URL.
- `renderer.js`: sets `window.__ext_personal_hub` over [ui/HubRenderer](ui/HubRenderer.md).

## Why an extension

The extension system already gives a feature its own tables, REST routes and
MCP tools that every agent surface (chat, sub-agents, background runs,
external MCP clients) picks up automatically, so the Hub needed no new core
wiring for data access. What core gained instead is generic: extension
Dashboard widgets and the `luma.ext()` bridge
([DashboardContribution](../../core/shell/extensions/DashboardContribution.md)).

## Network notes

The gateway's API security policy applies to `/api/hub` as to every `/api`
route: fresh profiles answer loopback only, so an automation on another
machine needs the network mode widened (Settings, Security). The OAuth callback
is a loopback redirect from the sign-in tab and needs nothing extra.

## Site setup offers

`_siteSetups(context, { trackerAccounts, tabs, accounts, calendar })` resolves
`{ registrar, calendars }`: a [HubSiteSetups](setup/HubSiteSetups.md) over `context.siteSetup` (or `null` on an
app without it) with six offers, in this order: a [ClickUpSiteSetup](setup/ClickUpSiteSetup.md) (over the
tracker accounts, a [ClickUpTokenReader](setup/ClickUpTokenReader.md) reading Electron's clipboard, the session
tabs and a [HubSettingsOpener](setup/HubSettingsOpener.md) over `context.browser`), a
[ClickUpWorkspaceSetup](setup/ClickUpWorkspaceSetup.md) (the same tracker accounts, tabs and opener), a
[CalendarSiteSetup](setup/CalendarSiteSetup.md) each for `google` and `microsoft` (over the session offer of the
same provider, the session tabs, the connection monitor, [AccountCalendars](connections/AccountCalendars.md), the
calendar service and the same opener) and a [SessionSiteSetup](setup/SessionSiteSetup.md) each for `google` and
`microsoft`. The calendar offers come before the session offers, so an Outlook calendar page is the calendar
offer's and an Outlook mail page the session offer's. `calendars` (`{ google, microsoft }`) also goes to [HubService](HubService.md) as `connections.calendarSetups`, for the settings
button. `activate` registers the offers after the scheduler and the monitor started; the browser removes them
with the add-on. Add-on version 1.4.0 (`manifest.js`; 1.4.0 adds the focus assistant: the optional `ext:mcp-connector`
dependency, the `focus` and `worklog` pages, the `digest` widget, the assistant UI assets and the `assistant`
and `assistantSetup` methods).

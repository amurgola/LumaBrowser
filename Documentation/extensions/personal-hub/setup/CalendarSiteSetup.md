# CalendarSiteSetup

`extensions/personal-hub/setup/CalendarSiteSetup.js`

The Hub's setup offer for a calendar site ("Show calendar in Hub"), one per
entry of `PROVIDERS`:

| Provider | Offer id | Hosts | Calendar pages |
|---|---|---|---|
| `google` | `personal-hub.google-calendar` | `calendar.google.com` | every page but a published calendar |
| `microsoft` | `personal-hub.microsoft-calendar` | `outlook.office.com`, `outlook.office365.com`, `outlook.cloud.microsoft`, `outlook.live.com` | the account's calendar (`/calendar/...`, `/owa/?path=/calendar/...`), not mail and not a published calendar ([OutlookCalendarPages](../connections/OutlookCalendarPages.md)) |

With no model, Start
keeps the tab signed in, reads the account signed in there and its calendars,
puts the account's main calendar on the agenda (and reads its events at once),
and opens Settings > Hub at that account's calendar ticks so the user ticks any
others. Hub settings start the same setup from the Calendars section
(`openSite`). Registered by [HubSiteSetups](HubSiteSetups.md), one instance per
entry of `PROVIDERS`.

## Methods

- `new CalendarSiteSetup({ provider, session, tabs, monitor, accounts, calendar, settings, timeoutMs? })`:
  `provider` is a `PROVIDERS` key (anything else throws); `session` the
  [SessionSiteSetup](SessionSiteSetup.md) of the same account kind (its
  `isKept`); [SessionTabs](../connections/SessionTabs.md),
  [ConnectionMonitor](../connections/ConnectionMonitor.md),
  [AccountCalendars](../connections/AccountCalendars.md), the
  [CalendarService](../calendar/CalendarService.md),
  [HubSettingsOpener](HubSettingsOpener.md); `timeoutMs` (default
  `CHECK_TIMEOUT_MS`, 45 s) is how long the account check may take.
- `offer()`: the offer for `context.siteSetup.register`, label
  `Show calendar in Hub`, with `run`, so it shows without a default model.
- `isBound(tab)`: see "When a tab is set up" below.
- `plan(tab)`: `{ summary, steps, warnings: [] }`, or `null` on a page that
  shows no account's calendar. Steps: keep the tab as a persisted tab (only
  while the session is not kept yet); read which account is signed in and its
  calendars; put the main calendar on the agenda and read its events, unless
  one of its calendars is there already; open Hub settings at the account's
  calendars. The summary names the account when the address picks one
  ("Google account 2's", "ana@example.com's").
- `run(tab, { progress, signal })` (the texts below are Google's; Microsoft's
  say "Microsoft 365" for "Google"):
  1. "Keeping this tab signed in": persists the tab when its session is not
     kept; a refusal throws `SessionSiteSetup.NOT_PERSISTED`.
  2. "Reading which Google account is signed in here": runs
     `monitor.check()` and waits up to `timeoutMs`. A check still running then
     opens Connections and fails ("... taking longer than usual. Hub settings
     are open at Connections: the account and its calendars appear there when
     it finishes."). The partition's row must be `ok`: `signed_out` fails with
     "Google reports no account signed in in this tab. Sign in here, then press
     Start again.", an error with its detail, no row at all with "Reload the
     tab". No account in the slot the address shows fails with "No Google
     account is signed in as account N in this tab", an account without
     calendars with "<email> has no calendars to show."
  3. "Adding <name> to the agenda" and "Reading the events of <name>": unless
     a calendar of the account is already shown, adds the primary calendar
     (else the first) through `accounts.set` and runs
     `calendar.syncSource` on it right away.
  4. Opens Settings > Hub at `HubSettingsOpener.accountCalendars(account)`.

  Resolves `{ message }`: "<name> is on the agenda with N events. Hub settings
  are open at the calendars of <email>: tick any others to show." (or "was
  already on the agenda", or "its events could not be read yet (<reason>)").
  After Stop (`signal`), nothing is added.
- `openSite()`: Hub settings' way in. The open tab on one of the hosts the
  user was on last whose page shows an account's calendar (`tabs.findOpen`
  with `slotOf` as the filter, hidden persisted tabs included, never a
  private one) is brought to the front, so an Outlook mail tab or a published
  calendar is never taken; with none, `startUrl` opens in a new tab of the
  user's own session (`https://calendar.google.com/calendar/r`,
  `https://outlook.office.com/calendar/`). Resolves `{ success, tabId }` or the
  browser's refusal. The offer and the run take over in that tab; a user who
  is signed out goes through Google's sign-in first, which redirects back to
  the calendar, where the offer appears.
- `CalendarSiteSetup.googleSlotOf(url)`: which account a calendar.google.com
  address shows: `/calendar/u/1/...` or `?authuser=1` is `{ authUser: 1 }`,
  `/calendar/u/ana@example.com/...` is `{ email }`, no number is
  `{ authUser: 0 }`; `null` for a published calendar (`/calendar/embed`,
  `/htmlembed`, `/ical`) and an unreadable address.
- `CalendarSiteSetup.googleCalendarIdOf(source)`: the Google Calendar id any
  calendar source reads (a session source's, an OAuth app's other than
  `primary`, the id inside a Google iCal address), else `null`.
- `CalendarSiteSetup.microsoftSlotOf(url)`: `{}` on an Outlook page that
  shows the account's calendar (an Outlook session holds one account), `null`
  on mail, a published calendar, another host and an unreadable address.
- `CalendarSiteSetup.microsoftCalendarIdOf(source)`: the `calendarId` of a
  `microsoft-session` or `microsoft` (OAuth app) source, else `null` (an OAuth
  source without one reads the default calendar, which names no id; an ICS
  feed's address carries none).
- `CalendarSiteSetup.labelOf(account, calendar)`: the main calendar is named
  after the account's address, as its tick under Connections is.

## When a tab is set up (`isBound`)

The offer counts the tab as set up when the session is kept (the tab is
persisted, or a persisted Gmail or Calendar tab holds the same session:
`SessionSiteSetup.isKept`) and a calendar of the account the address shows is
on the agenda:

- a session source in the same partition for the same account slot
  (`AccountCalendars.hasSource`; read from the sources alone, so it answers
  right after a restart, before the first account check), or
- once the account has been read (`AccountCalendars.find` over the last
  check), any calendar source whose calendar id is one of the account's
  calendars: an OAuth `google` source or an ICS feed of the same calendar
  counts, so the run never adds a second copy of a calendar.

A sign-in page and a page with no account's calendar count as set up (no
island). A session that is kept but has no calendar of this account shown is
offered again, also after the user unticks the last one in Settings.

## Adding a provider

A provider is one entry of `CalendarSiteSetup.PROVIDERS` plus one line in
two lists. The entry needs:

- `id`: the offer id (`personal-hub.<site>-calendar`).
- `name`: the calendar's name in the plan and messages ("Google Calendar").
- `account`: the provider key the
  [ConnectionMonitor](../connections/ConnectionMonitor.md) rows and
  [AccountCalendars](../connections/AccountCalendars.md) use (`google`,
  `microsoft`); `AccountCalendars.KIND` must map it to a session source kind.
- `accountName`: the account kind in messages ("Google", "Microsoft 365").
- `hosts`: the hosts the offer covers. Take them out of the matching
  [SessionSiteSetup](SessionSiteSetup.md) provider's `hosts` (keep them in its
  `sessionHosts`), or the two offers compete for the same tab.
  When the calendar shares its hosts with the session offer's other pages
  (Outlook's mail), keep the hosts in both and give the `SessionSiteSetup`
  provider a `leaves(url)` test for the calendar pages instead.
- `startUrl`: the page `openSite` opens when no tab of the site is open.
- `slotOf(url)`: which account of the session the page shows
  (`{ authUser }`, `{ email }`, or `{}` when a session holds one account),
  `null` for a page of the site that shows no account's calendar. `openSite`
  also uses it to pick which open tab to bring forward.
- `calendarIdOf(source)`: the calendar id any calendar source reads in this
  provider's terms (`null` when it is not one of its calendars), so calendars
  added another way are recognised.

Then: construct it in `PersonalHubExtension._siteSetups` with the
provider's `SessionSiteSetup` as `session`, add it to `calendars` and to the
registered `setups` (before the session offers), and add
`{ value, label }` to `CalendarSourcesSection.SITE_SETUPS` for the settings
button. The run, the bound rule, the settings selector and the sync need no
change: they work on the account rows and `AccountCalendars`, which are
provider-neutral.

## Why

- The calendar is what the user wants from a Calendar tab, so the offer ends
  with a calendar on the agenda, not at a list of ticks. The primary calendar
  is picked because it is the account's own and the agenda shows its events
  at once; the rest is the user's choice in Settings.
- One island per tab: calendar.google.com has only this offer, and it keeps
  the tab itself, so a user is never taken through "Enable sync to Hub" and
  then "Show calendar in Hub" on the same tab. Gmail keeps the session offer.
  Outlook's mail and calendar share a host, so there the page decides: the
  calendar offer is registered first and is bound (skipped) on any page
  without a slot, and the Microsoft session offer is bound with no plan on any
  calendar page (`leaves`), published ones included. A published calendar
  gets no island at all. Teams keeps the session offer: its calendar has no
  address of its own.
- Microsoft's account is read by the monitor's probe through the tab's own
  token ([MicrosoftAccounts](../connections/MicrosoftAccounts.md); an Outlook
  tab's is for the Outlook REST API, not Graph), and the added source is a
  `microsoft-session` source read the same way, so the offer adds no new way
  to read a calendar. An Outlook session holds one account, so its slot is
  `{}` and the error for a missing slot cannot happen there.
- "Bound" needs the session kept as well as the calendar: a calendar read
  through a session no tab keeps alive stops working when its cookies lapse
  (Connections lists it as "missing").
- The account check is the monitor's, so the run and Connections read the
  same accounts and the settings list is filled when the run opens it. It is
  waited for with a limit because a Microsoft probe in the same check can take
  a minute.
- Calendars added by other means cannot be tied to a partition, so they are
  matched by calendar id against the account's calendar list. The rule cannot
  see them before the account has been read; until then such a tab is offered,
  and Start ends with "already on the agenda" instead of a duplicate.
- A failed run can leave the tab persisted (step 1 runs before the account
  is read). That is deliberate: the user asked for the tab to be kept, and
  Connections flags it as signed out until they sign in there.

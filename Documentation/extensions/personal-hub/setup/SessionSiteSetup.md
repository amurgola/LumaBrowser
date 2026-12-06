# SessionSiteSetup

`extensions/personal-hub/setup/SessionSiteSetup.js`

The Hub's setup offer for a tab signed in to Gmail or Microsoft 365 ("Enable
sync to Hub"): the tab becomes persisted, the account signed in there is
checked, and Hub settings open at Connections for ticking calendars. The Hub
does these steps itself, with no model. Registered by
[HubSiteSetups](HubSiteSetups.md), one instance per provider.

## Methods

- `new SessionSiteSetup({ provider, tabs, monitor, settings })`: `provider` is
  `'google'` or `'microsoft'` (anything else throws);
  [SessionTabs](../connections/SessionTabs.md),
  [ConnectionMonitor](../connections/ConnectionMonitor.md),
  [HubSettingsOpener](HubSettingsOpener.md).
- `PROVIDERS`:
  - `google`: id `personal-hub.google`, host `mail.google.com`;
    `sessionHosts` `mail.google.com` and `calendar.google.com` (a persisted
    tab on either keeps the session). calendar.google.com has its own offer,
    [CalendarSiteSetup](CalendarSiteSetup.md), which keeps the tab as its
    first step.
  - `sessionHosts` (optional, defaults to `hosts`): the hosts whose persisted
    tabs keep the provider's session.
  - `microsoft`: id `personal-hub.microsoft`, hosts
    [MicrosoftAccounts](../connections/MicrosoftAccounts.md)`.HOSTS` (Teams and
    Outlook), with `leaves` set to
    [OutlookCalendarPages](../connections/OutlookCalendarPages.md)`.isCalendar`:
    Outlook's calendar pages have their own offer,
    [CalendarSiteSetup](CalendarSiteSetup.md).
  - `leaves(url)` (optional): the pages of the provider's hosts that another
    offer owns; this one is bound there and has no plan.
- `offer()`: the offer for `context.siteSetup.register`, with `run`, so it
  shows without a default model.
- `isBound(tab)`: true (no offer) when the tab is on a sign-in page, on a
  page the provider `leaves`, or `isKept(tab)`.
- `isKept(tab)`: whether the tab's session stays signed in for the Hub: the
  tab is persisted, or a persisted tab holds the same partition on one of the
  provider's `sessionHosts`. [CalendarSiteSetup](CalendarSiteSetup.md) asks it
  too.
- `plan(tab)`: `null` on a page the provider `leaves`, else
  `{ summary, steps, warnings: [] }`: keep the tab as a persisted
  tab; read which account is signed in and which calendars it has; open Hub
  settings to tick calendars.
- `run(tab)`: persists the tab (throws `NOT_PERSISTED` when the browser
  refuses), starts `monitor.check()` without waiting, opens Settings > Hub at
  Connections, and resolves `{ message: DONE }`.

## Why

- The Hub's connections come only from persisted tabs, so "enable sync" for
  Google and Microsoft 365 is persisting the tab and nothing on the site
  itself. That needs no model, and the offer therefore shows even when no
  model is set up.
- The account is the session's, whichever of the provider's sites the tab
  shows: a persisted Calendar tab in the same partition already covers Gmail.
- One island per tab: the Calendar tab's offer ends with a calendar on the
  agenda and keeps the tab itself, so this offer no longer covers
  calendar.google.com and the user is never walked through both there.
  Outlook's calendar and mail share a host, so the Microsoft offer keeps the
  Outlook hosts and leaves the calendar pages by path; Teams and Outlook mail
  still get "Enable sync to Hub".
- The account check can take a minute, so it is started and not waited for;
  Connections fills in when it is done.

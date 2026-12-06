# OutlookCalendarPages

`extensions/personal-hub/connections/OutlookCalendarPages.js`

Which addresses of Outlook on the web show a calendar. Mail and calendar share
Outlook's hosts, so the Hub's two Microsoft 365 offers are told apart by the
path: [CalendarSiteSetup](../setup/CalendarSiteSetup.md) ("Show calendar in
Hub") takes the account's calendar pages, and
[SessionSiteSetup](../setup/SessionSiteSetup.md) ("Enable sync to Hub")
leaves every calendar page to it.

## Methods (static)

- `HOSTS`: `outlook.office.com`, `outlook.office365.com`,
  `outlook.cloud.microsoft`, `outlook.live.com` (subdomains included).
- `isCalendar(url)`: any calendar page of Outlook: `/calendar` and anything
  under it, the classic `/owa/?path=/calendar/...`, and a published calendar
  (`/owa/calendar/<id>/<id>/calendar.html` or `.ics`). False for mail, other
  hosts and anything unparsable.
- `isAccountCalendar(url)`: the same without published calendars, which anyone
  can open and so show no signed-in account.

## Why

- A path test, not a host list: Outlook serves mail and calendar from the same
  host (`outlook.office.com/mail/...`, `outlook.office.com/calendar/...`), so
  the hosts cannot separate the offers the way `calendar.google.com` and
  `mail.google.com` do.
- A published calendar counts as a calendar page for the mail offer (it is not
  mail) but not for the calendar offer, so it gets no island at all.
- Teams has no calendar address of its own and stays with the session offer.

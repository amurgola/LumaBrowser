# AccountCalendars

`extensions/personal-hub/connections/AccountCalendars.js`

Turns the accounts the [ConnectionMonitor](ConnectionMonitor.md) found in the
persisted tabs into ticks: each account's calendars, marked with the calendar
source syncing it, and the tick that adds or removes that source. Google
calendars become `google-session` sources (`config: { calendar, calendarId,
partition, account, authUser? }`), Microsoft ones `microsoft-session` sources
(`config: { partition, account, calendarId, calendarName }`).

## Methods

- `new AccountCalendars({ monitor, calendar })`.
- `list()`: `[{ key, provider, partition, email, authUser, appLabel, title,
  status, detail, tabId, calendars: [{ id, name, color, primary, sourceId }] }]`,
  one per account; runs the first check when none has run.
- `known()`: the same list from the last check, without running one (`[]`
  before the first).
- `find({ provider, partition, slot })`: the account of that kind signed in to
  the partition at `slot`, from the last check, or `null`.
- `hasSource({ provider, partition, slot })`: whether a session source in the
  partition already reads a calendar of the account at `slot`; read from the
  sources alone, so it answers before the first check.
- `AccountCalendars.matchesSlot({ authUser, email }, slot)`: `slot` names one
  account of a session: `{ email }` by address (any case), `{ authUser }` by
  Google's account number (unset is 0), `{}` for the only or first one.
- `set({ provider, partition, authUser?, email?, calendarId, name?, color?,
  enabled })`: adds the source (it syncs at the next tick) or removes it with
  its events; resolves the updated list.

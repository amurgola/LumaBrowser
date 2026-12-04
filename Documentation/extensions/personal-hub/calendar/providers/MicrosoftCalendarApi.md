# MicrosoftCalendarApi

`extensions/personal-hub/calendar/providers/MicrosoftCalendarApi.js`

The two Microsoft APIs that serve an account's calendars, and the one request
both take. They share paths (`/me`, `/me/calendars`,
`/me/calendars/<id>/calendarView`) and queries (`startDateTime`,
`endDateTime`, `$top`, `$orderby`, `$select`, names in either case), so the
[calendar provider](MicrosoftCalendarProvider.md) and the
[account probe](../../connections/MicrosoftAccounts.md) build one request and
only the base address differs.

| `api` | Base | Whose token |
|---|---|---|
| `graph` (`GRAPH`) | `https://graph.microsoft.com/v1.0` | an OAuth sign-in, or a persisted Teams tab |
| `outlook` (`OUTLOOK`) | `https://outlook.office.com/api/v2.0` | a persisted Outlook tab |

## Why two

Outlook on the web holds no Graph token with calendar scope. Its Graph token
covers chat, files and people; its calendar scope (`Calendars.ReadWrite`) is
on a token for the `https://outlook.office.com` resource, and Graph refuses
that token (`InvalidAuthenticationToken`, "Invalid audience"). The Outlook
REST API accepts it. Seen 2026-12-04 on an `outlook.cloud.microsoft` tab: the
Hub found no token, called the tab stale, raised "needs attention" and listed
no calendars, while the user was signed in.

## Methods

- `url(credentials, path)`: the address of `path` on the API the credentials
  (`{ accessToken, api? }`) are for; Graph when `api` is not `outlook`.
- `get(url, credentials, fetchImpl?)`: `GET` with `Authorization: Bearer`,
  `Accept: application/json` and `Prefer: outlook.timezone="UTC"`. `url` is one
  from `url()` or a reply's `@odata.nextLink`. Resolves the body, renamed with
  `graphShaped` when the credentials name Outlook. Rejects with
  `Microsoft 365: HTTP <status>` carrying `.status`, or
  `Microsoft 365: sign in first` (no request made) without a token.
- `graphShaped(value)`: Outlook answers in PascalCase (`Subject`,
  `Start.DateTime`, `Organizer.EmailAddress.Address`); the first letter of
  every key is lower-cased at every depth, which gives Graph's names. Keys
  that already start lower-case or with `@` (`iCalUId`, `@odata.nextLink`)
  stay as they are.

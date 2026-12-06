# HubSiteSetups

`extensions/personal-hub/setup/HubSiteSetups.js`

Registers the Hub's setup offers with the browser (`context.siteSetup`,
[SiteSetupSurface](../../../core/shell/extensions/SiteSetupSurface.md)):
ClickUp, Gmail and Microsoft 365 (Teams, Outlook mail) tabs get "Enable sync
to Hub" on the island, Google Calendar and Outlook calendar pages "Show
calendar in Hub".

## Methods

- `new HubSiteSetups({ siteSetup, setups })`: `siteSetup` is
  `context.siteSetup` or `null`; `setups` are objects with `offer()`
  ([ClickUpSiteSetup](ClickUpSiteSetup.md), [ClickUpWorkspaceSetup](ClickUpWorkspaceSetup.md),
  [CalendarSiteSetup](CalendarSiteSetup.md),
  [SessionSiteSetup](SessionSiteSetup.md)).
- `register()`: registers every offer; returns how many (0 without
  `context.siteSetup`).
- `refresh()`: what the Hub is connected to changed, so open tabs are judged
  again. [PersonalHubExtension](../PersonalHubExtension.md) calls it on every
  `board.changed` (a tracker added, changed or removed, a token held or
  discarded), `calendar.changed` (a calendar added, changed or removed) and
  `connection.changed` (an account read or lost) event.

## Why

The Hub is a distributable add-on and may run on an app that has no
`context.siteSetup` yet. There it registers nothing and `refresh()` does
nothing.

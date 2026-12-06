# ClickUpWorkspaceSetup

`extensions/personal-hub/setup/ClickUpWorkspaceSetup.js`

The Hub's setup offer for a ClickUp workspace it does not import from yet,
while it already has a ClickUp token ("Add this workspace to Hub", id
`personal-hub.clickup-workspace`, host `app.clickup.com`). No model and no new
token: the token the Hub has is pointed at the tab's workspace, the tab becomes
persisted, and Hub settings open at the tracker form with that workspace's
lists ready to pick. Registered by [HubSiteSetups](HubSiteSetups.md), next to
[ClickUpSiteSetup](ClickUpSiteSetup.md), which is the offer while the Hub has
no token at all.

## Methods

- `new ClickUpWorkspaceSetup({ accounts, tabs, settings })`:
  [TrackerAccounts](../board/TrackerAccounts.md),
  [SessionTabs](../connections/SessionTabs.md),
  [HubSettingsOpener](HubSettingsOpener.md).
- `offer()`: the offer for `context.siteSetup.register`
  ([SiteSetupSurface](../../../core/shell/extensions/SiteSetupSurface.md)),
  with `run`, so it shows without a default model.
- `isBound(tab)`: true (no offer) when the address shows no workspace (a task
  link), on a sign-in page, while the Hub has no ClickUp token
  (`accounts.connected()` is false), and when the workspace is taken care of
  (`accounts.covers(teamId)`: a tracker imports from it, a tracker cannot be
  asked, or the held token waits for its lists). The workspace id is
  `ClickUpSiteSetup.teamIdOf(tab.url)`, the first number in the address.
- `plan(tab)`: `SUMMARY` and the steps `USE_TOKEN`, `KEEP_TAB` (left out for a
  tab that is persisted already) and `OPEN_SETTINGS`. No warnings.
- `run(tab, { progress })`: `accounts.holdFor(teamId)` (rejects, and so fails
  the setup with its words, when no token the Hub has can see the workspace),
  then persists the tab and opens Settings > Hub at the tracker form. Resolves
  `{ message }` naming the workspace; the message says so when the browser
  would not keep the tab.

## Why

- A ClickUp personal token works in every workspace its owner is in. The
  first version judged "connected" for the whole site once a token waited, so
  a user who set up one workspace and switched to another
  (`/9017612054/...` to `/2211295/...`) was offered nothing there
  (2026-12-04). Creating a second token for it would have been wrong too.
- The two ClickUp offers never show together: this one is bound while the Hub
  has no token, [ClickUpSiteSetup](ClickUpSiteSetup.md) is bound once it has
  one.
- Holding the token for the tab's workspace is what makes the finished setup
  count as connected (the island asks `isBound` again after a run) while the
  user still has to pick lists, and it tells the tracker form which
  workspace's lists to show
  ([TaskSourcesSection](../ui/settings/TaskSourcesSection.md)).
- The token can wait for one workspace at a time. Starting this setup on a
  second workspace before adding the first moves it there, and the first
  workspace is offered again.

## Open

A workspace of another ClickUp account (one the Hub's tokens cannot see) fails
with `TrackerAccounts.OUT_OF_REACH`, which tells the user to create a token
there and paste it in Settings. The model-driven setup is not offered for it.

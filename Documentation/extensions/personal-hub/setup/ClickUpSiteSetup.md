# ClickUpSiteSetup

`extensions/personal-hub/setup/ClickUpSiteSetup.js`

The Hub's setup offer for a ClickUp tab ("Enable sync to Hub", id
`personal-hub.clickup`, host `app.clickup.com`). The user's default model opens
ClickUp's API tokens page in that tab and creates a token for the Hub, the user
signs in again when ClickUp asks, the new token is taken straight into the Hub,
the tab becomes persisted, and Hub settings open at the tracker form with the
lists ready to pick. Registered by [HubSiteSetups](HubSiteSetups.md). It is the
offer while the Hub has no ClickUp token; once it has one, a workspace it does
not import from yet gets [ClickUpWorkspaceSetup](ClickUpWorkspaceSetup.md),
which reuses that token.

## Methods

- `new ClickUpSiteSetup({ accounts, reader, tabs, settings })`:
  [TrackerAccounts](../board/TrackerAccounts.md),
  [ClickUpTokenReader](ClickUpTokenReader.md),
  [SessionTabs](../connections/SessionTabs.md),
  [HubSettingsOpener](HubSettingsOpener.md).
- `offer()`: the offer for `context.siteSetup.register`
  ([SiteSetupSurface](../../../core/shell/extensions/SiteSetupSurface.md)),
  with `agent`, so it needs a default model.
- `isBound(tab)`: true (no offer) on a sign-in page, and once the Hub has a
  ClickUp token (`accounts.connected()`: one that waits for its lists, or a
  tracker).
- `agent(tab)`:
  `{ instructions: INSTRUCTIONS, withhold: WITHHELD_TOOLS, input, tools: [save_clickup_token] }`.
  The tool takes no arguments; its handler is `saveToken(tab)`; its island
  activity is "Saving the token in the Hub". `input` puts a box on the island
  while the user is asked something ("Created the token yourself? Paste it
  here."); its handler is `savePasted(tab, text)`.
- `saveToken(tab)`: reads the token from the tab, checks it with ClickUp and
  holds it for the tab's workspace (`accounts.hold(token, { teamId })`),
  persists the tab and opens Settings > Hub at the
  tracker form. Resolves `{ success: true, message }` for the model (who the
  token belongs to, how many trackers were re-keyed, what to tell the user) or
  `{ success: false, error }` (`NO_TOKEN`, or "ClickUp refused the token: ...").
  Nothing is persisted or opened on a failure. When the browser will not keep
  the tab (a private one, say) the token is still saved and the message says
  the tab could not be persisted, so the model passes that on.
- `savePasted(tab, text)`: the same save for a token the user typed or pasted
  on the island, found in the text with `ClickUpTokenReader.find`. Resolves
  `{ success: true, message }` in words meant for the user, or
  `{ success: false, error }` (`NOT_A_TOKEN`, or ClickUp's refusal).
- `ClickUpSiteSetup.teamIdOf(url)`: the workspace id an `app.clickup.com`
  address starts with (`/9011/...`), `''` when it has none.

## The plan the user sees

`STEPS`: open ClickUp settings > Apps; create a new API token there named
"LumaBrowser Hub" (`TOKEN_NAME`) that does not expire, with the sign-in ClickUp
asks for being the user's part; save the new token in the Hub (encrypted on
this computer); keep the tab as a persisted tab; open Hub settings to pick
lists.

`WARNINGS`: this adds a personal API token to the account; a token acts as the
user (the Hub reads tasks and posts status changes and comments with it); the
other tokens keep working, and this one can be deleted under Settings > Apps.

## The page it works on

Seen on a real workspace on 2026-12-04 (`/<workspace>/settings/apps`): a section
"API tokens" with "n/50 tokens used", a "Create token" button and a table
(Description, Token, Issued, Expires) whose tokens are masked
(`pk_42212...X2RG`) and cannot be read again. "Create token" opens a dialog
"Create API token": a description field, Expiration (Never, 30 days, 90 days,
1 year), the note "For security, you'll be asked to sign in again before the
token is created.", and Cancel / Create token. After the sign-in ClickUp
shows the new token once, hidden, with a "Copy to clipboard" button (reported
by the user; the token is never on the page as text). `INSTRUCTIONS` walk the
model through exactly that, hand the sign-in to the user
(`ask_user_takeover`), and have it call the tool as soon as that dialog is on
screen: the first call takes a token the user already copied and otherwise
starts listening to the button ([ClickUpTokenReader](ClickUpTokenReader.md)),
then the model clicks "Copy to clipboard" and calls the tool again. They also cover
the older page with a single "API Token" and Copy / Regenerate buttons: use
the token shown, Generate only when there is none, never Regenerate.

## Why

- A new token is created because an existing one cannot be read: the first
  version told the model to use the token on the page and never to create one
  while any exists, and on the real page it stopped at step 3.
- The token never passes through the model. The tool has no parameters and
  its reply is a confirmation; the box on the island goes to `savePasted` in
  the main process; the prompt's rules and `INSTRUCTIONS` tell the model never
  to read, type or repeat a token.
- `WITHHELD_TOOLS` (`get_source`, `screenshot`, `extract_data`, `collect_list`,
  `get_element`) are every page tool that returns page text or pixels: the new
  token is on screen, in plain text, while the model is still working.
- The model never types the user's password: the sign-in is handed over, and
  the same card offers the box for a user who would rather create the token by
  hand.
- One token per ClickUp account is enough, so this offer is judged for the
  site, not per workspace: a second workspace of the same account is offered
  by [ClickUpWorkspaceSetup](ClickUpWorkspaceSetup.md) with the token the Hub
  already has.
- The setup ends in Settings because picking lists is the user's choice.

## Open

- `observe_page` stays, because the model cannot act without it. It lists the
  page's controls with their labels and no field values. A token ClickUp
  rendered as the label of a button or link would reach the model that way;
  one shown as text or in a field does not. ClickUp's own dialog shows the new
  token hidden, so nothing on the page holds it.
- Checked with a scripted model against a local stand-in of the page above
  (2026-12-04): create, sign-in handed over, continue, token saved, tab
  persisted, settings open; the token handed over only by a copy button; and
  the pasted-token path. The token appeared in none of the requests sent to
  the model. The stand-in for the last dialog is built from the user's
  description, not from the real markup, and no real model has run it.

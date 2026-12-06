# HeldToken

`extensions/personal-hub/board/HeldToken.js`

A tracker API token taken from the user's own tab that has no tracker yet. It
is kept in the secrets store, with whose it is, until the user picks lists in
Settings (it becomes that tracker's token,
[BoardService](BoardService.md)`.addSource({ held: true })`) or discards it.

## Methods

- `new HeldToken({ secrets, db, now })`: `secrets` is `{ get, set, delete, has }`
  (the token goes under `SECRET_ID`, `hub:task:held:token`); `db` is the
  extension's settings (the description goes under `INFO_KEY`,
  `board.heldToken`).
- `hold(token, { accountId, account, teamId })`: stores the token and
  `{ accountId, account, teamId, heldAt }`; returns `info()`. `account` is the
  name shown to the user, `accountId` the tracker's own id for the token's
  owner, `teamId` the workspace whose lists the token waits for (`''` when the
  tab showed none).
- `info()`: `{ accountId, account, teamId, heldAt }` while a token is held,
  else `null`. Never the token itself.
- `token()`: the token, or `null`.
- `clear()`: forgets both.

## Why

The ClickUp setup ends with the token in hand but no lists chosen, and a
tracker cannot exist without lists. Holding the token lets the setup finish
without the token ever being shown or typed: Settings opens on the tracker form
already "signed in", and the token moves to the new tracker when the user adds
it. Only `info()` crosses IPC.

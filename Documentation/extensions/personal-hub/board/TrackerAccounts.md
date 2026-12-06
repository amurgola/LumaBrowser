# TrackerAccounts

`extensions/personal-hub/board/TrackerAccounts.js`

Whose tracker tokens the Hub holds and which workspaces its trackers import
from. Takes a token read from the user's own tab (checks it, keeps it held
until lists are picked, and hands it to the trackers of the same account, so a
regenerated token does not strand them), and answers which account and
workspaces a tracker belongs to.

## Methods

- `new TrackerAccounts({ board, secrets, held, provider, db, emit, fetchImpl })`:
  `board` is the [BoardService](BoardService.md) (`listSources`), `secrets` the
  trackers' token store, `held` a [HeldToken](HeldToken.md), `provider` the
  tracker's [TaskProvider](TaskProvider.md) (`identify`, `workspaces`, `teams`), `db`
  the extension's settings, `emit(type, payload)` the Hub's change events.
- `hold(token, { teamId = '' })`: asks the provider whose token it is (rejects
  when the tracker refuses it, and then nothing is held), re-keys the trackers
  of the same account, holds the token for the lists of that workspace, and
  emits `board.changed` with reason `held-token`. Resolves
  `{ user: { id, username, email }, updated }`, where `updated` counts the
  trackers whose token changed.
- `holdFor(teamId)`: for a second workspace of an account the Hub already has
  a token of. Asks each token the Hub has (the waiting one first, then the
  trackers', each once) which workspaces its owner is in (`provider.teams`),
  and holds the first that sees `teamId`, as `hold` does. Resolves
  `{ user, updated, team: { id, name } }`. Rejects with `OUT_OF_REACH` when
  none sees it (a refused token sees nothing), with `NO_TOKEN` when the Hub
  has none.
- `held()`: `{ accountId, account, teamId, heldAt }` while a token waits for
  its lists, else `null`.
- `connected()`: whether the Hub has anything of the tracker yet, a waiting
  token or a tracker.
- `covers(teamId)`: whether a workspace is taken care of: the held token waits
  for its lists, or a tracker imports from it, or a tracker cannot be asked
  (it might be this workspace's, so no offer over a guess).
- `discard()`: forgets the held token and emits `board.changed`.
- `trackers()`: the board's sources of kind `clickup`.
- `describe(source)`: `{ id, teamIds }`, the token owner's id and the
  workspaces the tracker's chosen lists are in; `null` when the tracker cannot
  be asked (no token, or it was refused).

## Why

- ClickUp gives each person one API token, so a new one replaces the old
  everywhere. Re-keying the Hub's own trackers of that account is the part of
  "this may affect your other keys" the Hub can fix by itself.
- The account id of a tracker importing "my" tasks is the assignee id it
  already resolved (`config.assigneeId` with `assignee` blank or `me`). That
  needs no request and still works when the tracker's old token is dead, which
  is exactly when re-keying matters. Any other tracker is asked through
  `describe`.
- `describe` uses the provider's `workspaces` call (one request per list and
  per workspace) instead of a full discovery, because it runs in the
  background when the user merely opens a ClickUp tab.
- Answers are remembered in the extension settings under
  `board.trackerAccounts` (`{ [sourceId]: { id, teamIds, lists } }`), not on
  the tracker's config: writing the config would re-place its tasks and
  announce a change. An answer is stale once the tracker's lists change (the
  `lists` key), and entries of trackers that no longer exist drop out with the
  next write.
- A tracker that could not be asked is not asked again in this session, so a
  dead token does not cause a request on every navigation. Re-keying it clears
  that memory.

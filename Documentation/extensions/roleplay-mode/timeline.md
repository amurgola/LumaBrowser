# timeline

`extensions/roleplay-mode/timeline.js`

The roleplay story as a time series over the conversation's message tree. UMD:
`window.RP_TIMELINE` on the chat page (served from
`/llm-ui/ext/roleplay-mode/timeline.js`, declared in `chatUi.assets`) and
`require('../timeline')` in the main process, so both sides run one
implementation.

## Shape (`meta.data`)

- `timeline = { v: 1, base, entries, vault }`.
  - `base`: the snapshot before any reply (the setup state; for a conversation
    older than the timeline, its state when the timeline was added).
  - `entries[assistantMessageId] = { at, turn, state, activity }`: the snapshot
    after that reply, and the reply's activity record (`{ status, steps,
    changes, at }`, see [TurnActivity](pipeline/TurnActivity.md)).
  - `vault = { characters: { id: assets }, scenes: { id: assets } }`: the image
    assets of rows that are not in the head.
- `headId`: the reply whose point the top-level fields show, or `null` (base).
- A snapshot is `{ characters, scenes, activeSceneId, currentState, story,
  lastRender }` with the image fields (`CHAR_ASSETS`: `art`, `figure`,
  `avatar`, `outfits`; `SCENE_ASSETS`: `bg`) left out. Assets are global: a head
  row carries its own, and a row leaving the head parks them in the vault, so
  no image is stored twice.

## Functions

- `snapshot(data)`, `ensure(data)` (adds a timeline with the head as base;
  true when added), `reset(data)` (starts over from the head).
- `commit(data, messageId, { activity }?)`: records the head as that reply's
  point (or as the base for `null`) and makes it the head; an earlier activity
  record is kept unless one is given.
- `resolve(data, pathIds)` `{ headId, state }`: the newest point on the path,
  else the base. `entry(data, messageId)`.
- `materialize(data, pathIds)`: the head becomes the state at the end of the
  path (root first): rows from the point, assets moved between rows and vault,
  `lastShot` from the newest reaction image on the path, `lastRender` only when
  its reply is on the path, ledger rows and chronicle beats of replies off the
  path dropped. Returns true when the head changed.
- `forget(data, messageId)`: drops a removed reply's point.
- `syncDefinitions(data, prev)`: a setup edit reaches every point, but only
  what it changed against `prev`: each changed definition field of a character
  (`name`, `description`, `appearance`, `seed`, and each `profile` field on its
  own) or scene (`name`, `description`); blank, null and absent compare equal.
  Rows the edit added join every point (absent, blank chronicle); rows it
  deleted leave every point and the vault. The edit is logged:
  `timeline.rev` counts edits, `timeline.edits` keeps the last 20
  (`{ rev, characters, scenes }`, each `{ patches, added, removed }`).
- `mergeForSave(latest, ours, { ownId, activeIds, liveIds })`: what a server
  reaction stores: the stored data with the reaction's own point (every logged
  edit newer than the reaction's copy applied to it), image,
  `pendingArtAudit` and `assetRetry` folded in, assets merged (the reaction's
  renders win per key, wardrobes and cached pose figures are unions), points of
  deleted messages pruned, and the head re-derived for the active path.
- `adoptHead(data, payload)`: the page takes a `mode:world` announcement (head
  rows, story, `headId`, `timelineEntry`), parking the assets of rows that leave.
- `continuationIds(messages)`: the ids a new reply continues from, everything
  before the newest user message (a regenerate's old reply still trails the
  path when the turn is prepared).
- `changes(before, after)`: up to 24 `{ kind, text }` lines: cast, place,
  ledger events, presence, mood, outfit, condition, bond, reveal, profile,
  clock, threads, memory, pressure.

## Why

The story used to be one mutable blob: a regenerate built on the replaced
reply's changes (and doubled its turn counter, clock and threads), a variant
switch kept whatever ran last, and a deleted reply only lost its ledger rows
and beats. Points keyed by reply id make each branch's state its own.

`turnLog` (where the verbose turn log is written) is a server-owned key like
`assetRetry`: a reaction's save keeps its own value over the stored one.

## Regenerate scenario test (2026-12-08)

It checks the narrator's request and the stored state for anything of the replaced reply, including the timing races (regenerating while the replaced reply's world update runs, answering within and after the wait for the new one).

Two cases found by it are fixed (2026-12-08):

- `syncDefinitions` used to copy each head character's whole definition,
  including AI-written profile fields such as a cleared `hides`, to every
  point: an edit made while a later-replaced reply was the head spread that
  reply's changes to every branch. It now copies only the changed fields.
- An edit saved while a reply's world update ran was lost (that reply's point
  was built before the edit and became the head). `mergeForSave` now applies
  the logged edits the reaction had not seen.

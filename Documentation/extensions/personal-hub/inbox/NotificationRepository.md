# NotificationRepository

`extensions/personal-hub/inbox/NotificationRepository.js`

Plain queries over `hub_notifications`: the full, persistent log of
intercepted web notifications (the Notifications extension keeps only the
newest fifty in a settings value), each tagged with the app and thread it
belongs to.

## Methods

- `insert(row)` with `{ id, receivedAt, app, host, partition, tabTitle, title,
  body, url, tag, sender, threadKey, threadId, dedupeKey, data }`; `get(id)`.
- `hasDedupe(dedupeKey, sinceIso)`: the same key logged at or after `sinceIso`.
- `listForThread(threadId, { limit })`.
- `latestForThreads(threadIds)` -> `{ threadId: notification }`: the newest
  notification of each thread, in one grouped query per `CHUNK` = 400 ids
  (SQLite reads the other columns from the row holding `MAX(received_at)`);
  threads with none are absent, repeated or empty ids are ignored.
- `listRecent({ limit, offset, app, since })`
  (newest first; `app` narrows to one app, `since` to rows received at or
  after that ISO time), `count()`.
- `listBetween({ from?, to?, senders?, limit = 2000 })`: newest first,
  received in `[from, to)` (either may be left open); `senders`, lower-case
  fragments, keeps only notifications whose sender contains one of them (`%`
  and `_` in a fragment are dropped; an empty list returns nothing). The
  timeline narrows the log with it before the people memory decides who
  each notification is from ([TimelineService](../timeline/TimelineService.md)).
- `setSender(id, sender)`: stores the sender a notification reads as now
  (an empty one as `''`), for
  [InboxService](InboxService.md)`.reclassify`.
- `pruneBefore(beforeIso)`: drops older rows, returns how many.
- `static hydrate(row)`.

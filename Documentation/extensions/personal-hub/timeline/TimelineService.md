# TimelineService

`extensions/personal-hub/timeline/TimelineService.js`

Everything that passed between the user and one person, or within one
context, by day, newest first. Plain aggregation: nothing here asks a
model, and no summary is written.

What a timeline holds:

- **Messages and mail** (`type: 'message'`): notifications from
  `hub_notifications`, rolled up per feed item and day. For a person, the
  log is first narrowed to senders containing one of their addresses or
  names, then each notification is kept only when the people memory says it
  came from them (`ContactService.sender`, so all their identities count:
  each address, each workspace name). For a context, a notification is kept
  when it is filed there or came through an address the user gave that
  context.
- **Meetings** (`type: 'event'`): for a person, events whose organizer or
  an attendee has one of their addresses (or, with no address, their
  name); for a context, events of a calendar the context owns.
- **Task comments** (`type: 'task'`), per task and day: for a person,
  comments they wrote (by name); for a context, comments on a tracker the
  context owns.

Each message entry carries `contexts`, every context it touches
([ContextService](../context/ContextService.md) `badgesForItem`: where it is
filed, where it arrived, and the context of the address it came through),
so a mixed item is listed once with several badges; and `senders`, the
identity each message came through (`casey@artella.com`, "Casey Murgola on
slack"), which is what shows a wrong merge.

Ranges are whole local days. The default is the last 14 days to today;
`day` asks for one day. `olderDay` is the latest day before the range with
anything the filters keep (looking back 120 days), and in the one-day view
`newerDay` the first day after it, up to today.

## Methods

- `new TimelineService({ notifications, threads, taskMessages?, calendar?,
  contacts, contexts, now? })`:
  [NotificationRepository](../inbox/NotificationRepository.md),
  [ThreadRepository](../inbox/ThreadRepository.md),
  [TaskMessageRepository](../board/TaskMessageRepository.md),
  [CalendarService](../calendar/CalendarService.md) (`listEvents`),
  [ContactService](../contacts/ContactService.md),
  [ContextService](../context/ContextService.md).
- `timeline({ contactId | contextId, from?, to?, day?, app?, context?,
  identity? })` -> `{ subject: { type, id, name }, from, to, day, days: [{
  day, entries }], facets: { channels, contexts, identities }, olderDay,
  newerDay }`. `app` keeps one channel (an app, `calendar` or `tasks`),
  `context` one context badge, `identity` one identity key (and only its
  messages within an entry). `facets` list what the range holds before
  the filters, for the chips. A day that is not `YYYY-MM-DD`, an unknown
  contact or no subject is refused.

Entry shapes: message `{ id, type, threadId, app, kind, title, day, at,
count, contexts, senders, messages: [{ at, text, sender, identityKey }],
canOpen }`; event `{ id, type, app: 'calendar', title, day, at, endsAt,
allDay, sourceLabel, people, contexts }`; task `{ id, type, app: 'tasks',
taskId, title, url, day, at, count, contexts, messages }`.

Measured on a copy of the owner's data (2,500 notifications): a person's 14
days in about 70 ms, a context's in about 500 ms (most of it the 120-day
look back for `olderDay`).

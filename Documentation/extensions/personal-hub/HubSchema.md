# HubSchema

`extensions/personal-hub/HubSchema.js`

Creates and migrates the Hub's tables in the shared settings database, and
seeds the default board columns the first time.

## Tables

- `hub_calendar_sources`, `hub_task_sources`: one row per remote source (kind,
  label, JSON `config` without secrets, `enabled`, `interval_ms`, the sync
  bookkeeping `next_sync_at` / `last_sync_at` / `last_status` / `last_error`).
  Calendar sources also carry a `color`.
- `hub_calendar_events`: synced occurrences, unique per `(source_id, uid,
  starts_at)` so a recurring series expands into one row per occurrence.
- `hub_notifications`: the full intercepted-notification log (app, host,
  title, body, url, tag, sender, `thread_key`, `thread_id`, `dedupe_key`, JSON
  `data`), indexed by time, thread and dedupe key.
- `hub_threads`: the activity feed's items, unique per `(app, thread_key)`,
  with `state` (open, reviewed, snoozed, done; `done` is an item the user
  dismissed), `priority`, `summary`, `labels`, `context` (an automation's
  `kind` is kept here), `task_id`, `snooze_until` and `dismissed_at` (when
  the user last dismissed the item; it stays after new activity brings the
  item back).
- `hub_board_columns`: the board's columns (`key` unique, `sort_order`, `is_done`, and `my_part_done`: the user marked the column "My part is done", so the assistant counts a task there as finished for them).
- `hub_tasks`: local and imported tasks (`source_id` + `remote_id` unique),
  the `column_key` they sit in, the `remote_status` last seen and its
  `remote_status_color`, the `list_id` / `list_name` it came from, a
  `pending_status` still to push, the last push error `sync_error`, `archived`
  instead of deleted, and `hidden` (the user tucked it off the board).
- `hub_task_messages`: a task's conversation, `direction` local or remote,
  `synced` and `sync_error` for local messages still to post.
- `hub_contexts`: the user's contexts, the companies or areas of life
  everything is filed under (`name`, `color`, `sort_order`).
- `hub_context_rules`: what belongs to each context, one row per rule
  (`context_id`, `kind`: conversation, url, partition, domain, app,
  calendar or tasks, and `value`), indexed by context
  ([ContextService](context/ContextService.md)).
- `hub_summaries`: the last AI summary of each context's activity, keyed by
  `context_key` (a context id, or `other`), with the `signature` of the
  items it was written from, the `summary` as JSON, the `model` that wrote
  it and the last `error`
  ([ActivitySummarizer](summary/ActivitySummarizer.md)).
- `hub_contacts`: the people the activity feed has seen, one row per person
  (`name`), with `kind` (`person` or `general`, default `general`),
  `profile`, what is known about the contact as JSON (default `{}`;
  [ContactProfile](contacts/ContactProfile.md)), `context_id`, the
  context the contact belongs to, kept equal to its primary tie's (empty
  for none; [ContextService](context/ContextService.md)`.contextOfContact`),
  `confirmed_at`, when the user confirmed it (null: still to sort), and
  `added_at`, when the user added it by hand (null for one made from a sender).
- `hub_affiliations`: a contact's ties to contexts, unique per
  `(contact_id, context_id)`, with `role`, `is_primary`, `starts_on` and
  `ends_on` ([AffiliationService](contacts/AffiliationService.md)).
- `hub_relations`: labelled ties between people, or the user (`me`) and a
  person: `from_id`, `to_id`, `label` (what to_id is to from_id) and
  `inverse` ([RelationService](contacts/RelationService.md)).
- `hub_identity_settings`: what the user said about one address or handle,
  keyed by `identity_key` ([IdentityKey](contacts/IdentityKey.md)):
  `context_id` and `shared`.
- `hub_contact_merges`: every merge of two contacts with the JSON `record`
  an exact undo needs, `merged_at` and `undone_at`
  ([ContactMerge](contacts/ContactMerge.md)).
- `hub_contact_identities`: every way a contact appears (`contact_id`, the
  `app`, the `handle`: an address or a normalised name, the `display` name,
  the `context_id` it was seen in, empty for none, `first_at`, `last_at` and
  a `count` of sightings), unique per `(app, handle, context_id)` and
  indexed by contact and by handle
  ([ContactService](contacts/ContactService.md)).
- `hub_snapshots`: the conversation text last read from the user's tab for
  an activity item, keyed by `thread_id`, with the `scope` it was read at
  (`conversation` or `tab`), the `url` read, `source_at` (the item's last
  activity the text reflects) and `taken_at`
  ([ConversationReader](snapshot/ConversationReader.md)).

That is eighteen tables. The focus assistant adds twenty-one more
(`hub_assistant_*`) and a few columns on `hub_contacts` and `hub_tasks`;
[AssistantSchema](assistant/AssistantSchema.md) lists them. Index names avoid the words `from`, `into`, `join`
and `update` followed by a space: the extension DatabaseService reads the
word after one of them as a table name.

## Methods

- `ensure(db)`: runs every `CREATE ... IF NOT EXISTS`, applies `ADDED_COLUMNS`
  (`hub_tasks.hidden`, `remote_status_color`, `list_id` and `sync_error`,
  and `hub_contacts.kind` (`TEXT NOT NULL DEFAULT 'general'`),
  `hub_contacts.profile` (`TEXT NOT NULL DEFAULT '{}'`) and
  `hub_contacts.context_id` (`TEXT NOT NULL DEFAULT ''`), and
  `hub_threads.dismissed_at` (`TEXT`), `hub_contacts.confirmed_at`
  (`TEXT`) and `hub_contacts.added_at` (`TEXT`), and
  `hub_board_columns.my_part_done` (`INTEGER NOT NULL DEFAULT 0`); each skipped when the column exists), seeds `DEFAULT_COLUMNS`
  (backlog, todo, doing, review, done) when the column table is empty, and
  runs [PeopleMigration](contacts/PeopleMigration.md) (once: Belongs to
  becomes the primary tie, described contacts are confirmed), then
  [AssistantSchema](assistant/AssistantSchema.md)`.ensure` (the assistant's
  tables, `hub_contacts.is_priority`, `priority_source`, `priority_reason`
  and `priority_set_at`, and `hub_tasks.context_id`, `origin`,
  `assistant_state`, `resurface_at` and `parked_reason`).

## Why

Tasks are archived, never deleted, by a sync so the messages written here
survive a task leaving the user's ClickUp filter. The notification log is a
real table rather than the 50-entry settings value the Notifications extension
keeps, because the activity feed needs history and per-thread lookups.

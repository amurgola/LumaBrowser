# ContactService

`extensions/personal-hub/contacts/ContactService.js`

The Hub's memory of people. Every sender the activity feed sees becomes an
identity (how someone appears in one app, in one context), and identities
are gathered into contacts (one person). The Hub joins what is safe to join
on its own and only suggests the rest; the user merges, splits, renames and
keeps apart in Settings > Hub > People
([PeopleSection](../ui/settings/PeopleSection.md)). Summaries use it to name
a participant as the person the user knows
([ActivitySummarizer](../summary/ActivitySummarizer.md)). Each contact also
carries what is known about it ([ContactProfile](ContactProfile.md)): a
person or a general contact, its fields, further details and notes, written
by the user or a tool, plus what a model proposed and the user has not
decided on ([ContactProfiler](ContactProfiler.md)), its ties to contexts
with a role ([AffiliationService](AffiliationService.md); the primary one
is Belongs to, which helps file what they send the user directly,
[ContextService](../context/ContextService.md)), and whether the user
confirmed it (people only seen wait under To sort). The user can merge
(and undo a merge exactly, [ContactMerge](ContactMerge.md)), split, move an
identity to another person, give an identity its own context, mark an
address shared, rename and confirm. Emits `contact.changed` after a change
the user or a new person made.

## Joining

- The same address anywhere is the same person, whatever the app or context.
- The same name on the same app is the same person, whichever context each
  conversation is filed under: Dana Reyes in two channels of one Slack. This
  holds for a single-word name too.
- The same full name (two words or more) inside one context is the same
  person across apps: Dana Reyes in Acme's Gmail and in Acme's Slack.
- The same full name on different apps in different contexts is only
  suggested (`suggestions`), and a single-word name never joins across apps
  by itself.
- A sender that does not read as a person is not remembered (`parse`).
- An address the user marked shared ([IdentitySettingRepository](IdentitySettingRepository.md))
  joins nobody: a sender that signs a name through it is the person of that
  name (`viaShared`), and only an unsigned one is the mailbox itself.

`_sameIdentity(who, app, contextId)` is those rules for a sender not seen
in this app and context before: the first identity with the same address,
else one with the same handle on the same app, else (for a full name) one
with the same handle in the same context.

## Methods

- `new ContactService({ contacts, db, emit?, now?, affiliations?,
  identitySettings?, merger? })`: `contacts` a
  [ContactRepository](ContactRepository.md), `db` the extension's
  DatabaseService (the kept-apart pairs, and the tables the defaults read),
  `emit(type, payload)` the renderer push, `now()` a Date that ages and
  coming birthdays are worded against (default the clock).
  `affiliations` ([AffiliationService](AffiliationService.md)),
  `identitySettings` ([IdentitySettingRepository](IdentitySettingRepository.md))
  and `merger` ([ContactMerge](ContactMerge.md)) are built over `db` when
  not given.
- `observe({ app, sender, contextId?, at? })` -> the contact, or `null` when
  the sender does not read as a person. A known identity (same app, handle
  and context) is touched: its last time moves and its count grows. A new
  one joins the contact the rules above find, else a new contact named as
  the sender appeared, and `contact.changed` is emitted.
- `lookup({ app, sender, contextId? })` -> the contact a sender is already
  known as, with its identities, or `null`. Never creates anything. The
  identity of that app, handle and context first, else whatever the joining
  rules find (`_sameIdentity`).
- `find({ app, sender })` -> the one contact a sender can be before its
  context is known (the contact is what may decide the context), or `null`.
  Never creates anything. An identity with the same handle on the same app
  wins; otherwise an address matches anywhere, and a full name only when a
  single contact goes by it. A single-word name seen only on another app,
  or a full name two contacts share, answers `null`.
- `sender({ app, sender, place? })` -> what filing an item needs about who
  sent it, or `null`: `{ contact (as find gives it), identityKey,
  identityContextId (the context the user gave that address or workspace
  name, or null), shared }`. `place` is the context where the item arrived
  (its tab, link, domain or app), which picks the workspace a name belongs
  to. Never creates anything.
- `backfill(rows)` -> how many rows were people: `observe` over `[{ app,
  sender, contextId, at }]`, oldest first, to seed the memory from the
  notification log already kept.
- `isEmpty()`: whether there is no contact yet.
- `list({ query = '', limit = 200, confirmed = null })` -> `[{ id, name,
  kind, contextId, confirmed, profile: { fields, details, notes, suggested
  }, role, about, affiliations: [{ id, contextId, role, primary, startsOn,
  endsOn }], identities: [{ id, app, handle, display, contextId, lastAt,
  count }], lastAt, count }]`, most recently seen first; `confirmed` true
  or false keeps only confirmed contacts, or only those still to sort. A contact
  with no identity is listed only when the user added it by hand (`addedAt`; one that lost its identities to a
  tidy stays out), and sorts by when it was added until it is seen; `lastAt` and `count` are the newest
  sighting and the total over the identities. The contact's own `contextId`
  is the context it belongs to, or `null`. `role` is `ContactProfile.role` (a person's
  relation, what a general contact is) and `about` is
  `ContactProfile.about`, the one line the assistant reads. The profile's
  `dismissed` list is not handed out. `query` narrows by part of the name,
  of `about`, a handle or an app. A contact left with no identity is not
  listed. Every method below that returns a contact returns this shape.
- `kinds()` -> `ContactProfile.KINDS`, the form each kind of contact has:
  `[{ kind, label, fields: [{ key, label, type, hint?, options? }] }]`.
- `get(id)` -> one contact with its identities, or `null`.
- `identityGroups(contactId)` -> the contact's identities as the user
  thinks of them, one per [IdentityKey](IdentityKey.md): `[{ key, id, ids,
  app, apps, handle, display, seenIn, contextId, shared, count, firstAt,
  lastAt }]`, most recently seen first. `seenIn` is the contexts its rows
  were filed under when seen, `contextId` the one the user gave it.
- `keptApart(aId, bId)` -> whether the user said these two are different
  people (a rejected suggestion, a split).
- `merges(contactId)` -> the merges into it that can still be undone.
- `suggestions({ limit = 20 })` -> `[{ a, b, reason }]`: pairs of contacts
  with the same full name, `reason` `Same name in different contexts`. Pairs
  the user said are different people are left out.
- `merge(intoId, fromId)` -> the merged contact, confirmed: everything
  `fromId` goes by now belongs to `intoId`, which keeps its name, and
  `fromId` is gone ([ContactMerge](ContactMerge.md): the profiles are
  joined, what `intoId` says stays and `fromId` fills the blanks; ties to
  contexts and relations move; the merge is logged for an exact undo).
  Throws `Name two different contacts to merge.` and `Contact not found.`.
- `join(intoId, fromId)`: the same, for the joins the Hub makes on its own
  ([ContactTidy](ContactTidy.md)); the contact is not counted as confirmed. Its `contact.changed` carries
  `{ contactId: intoId, fromId, reason: 'merged' }`, so the focus assistant's reply layer keeps the joined
  person's reply policy right ([HubChangeFlow](../assistant/HubChangeFlow.md)).
- `undoMerge(mergeId)` -> `{ contact, into, profileKept }`.
- `split(identityId)` -> the new contact: one identity (every row of its
  [IdentityKey](IdentityKey.md)) becomes a person of its own, named as that
  identity appears, and the pair is recorded as kept apart so it is neither
  suggested nor joined back. Throws `Identity not found.` and `This is the
  only way this contact appears; there is nothing to split.`.
- `moveIdentity(identityId, contactId)` -> the person it moved to: one
  identity (every row of its key) belongs to another person. The contact it
  leaves goes when nothing else is left on it, nothing is recorded about it
  and it has no tie to a context.
- `setIdentity(identityId, { contextId?, shared? })` -> the contact: what
  the user says about one identity, kept per key; with neither set the
  setting is forgotten.
- `create({ name, kind = 'person' })` -> the contact: one the user adds by hand (a person who never wrote, such as a
  colleague named for a hand-off): the name trimmed and cut to `MAX_NAME` = 60, `addedAt` stamped, the kind saved,
  confirmed, `contact.changed` emitted. Throws `A contact needs a name.` for an empty name.
- `confirm(id)` -> the contact: it leaves To sort.
- `rename(id, name)` -> the contact; the name is trimmed and cut to
  `MAX_NAME` = 60. Throws `A contact needs a name.` and `Contact not
  found.`.
- `notSame(aId, bId)` -> `true`: the user said these two are different
  people, so the pair is not suggested again.
- `saveProfile(id, patch = {})` -> the contact: changes what is kept about
  it. `patch` is `{ kind?, fields?, details?, addDetails?, notes?, addNote?
  }` as `ContactProfile.apply` reads them, plus `contextId?`: the context
  the contact belongs to, made its primary tie
  (`AffiliationService.setPrimary`), `''` for none
  ([HubService](../HubService.md)`.saveContactProfile` is what checks that
  the context exists). Only what is given changes, a missing or empty
  `kind` keeps the current one, and the contact is confirmed. Throws `Contact not found.` and
  whatever `ContactProfile.cleanKind` and `apply` throw.
- `propose(id, proposals)` -> the contact: what a model read out of the
  conversations (`[{ key, value, why }]`) kept as suggestions through
  `ContactProfile.propose`; nothing is written into the profile itself.
  Throws `Contact not found.`.
- `resolveSuggestion(id, suggestionId, accept)` -> the contact: accepted,
  the suggestion is written into the profile (`ContactProfile.accept`,
  which may change the kind); otherwise it is dropped and remembered so it
  is not proposed again (`ContactProfile.dismiss`). Throws `Contact not
  found.` and `That suggestion is no longer there.`.
- `static parse(sender, app = '')` -> `{ handle, display, isEmail }` or
  `null`. A sender carrying an address has the lower-cased address as its
  handle and the rest of the text as its display name (the address itself
  when there is none). Otherwise the handle is the name in lower case with
  punctuation and extra spaces removed. `null` for an empty sender, one
  longer than 120 characters, a name longer than 60, one starting with `#`
  or `@` (a channel), one with no letter, the app's own name, and anything
  `NOT_PEOPLE` matches (no-reply, notifications, mailer-daemon, support,
  team, admin, system, a bot, `via`).

## Storage

Ids are made by RecordId with the prefixes `con` (contact), `cid`
(identity) and `sug` (a suggestion on a contact's profile). The kind, the
profile, the context (the primary tie's, kept by AffiliationService) and
`confirmed_at` are stored on the contact's row. Ties are
`hub_affiliations`, what the user said about an identity
`hub_identity_settings`, merges `hub_contact_merges`. The pairs the user keeps apart are the setting
`contacts.notSame`, a list of `<id>|<id>` keys with the two ids sorted.

## Events

`contact.changed` with `{ contactId, reason }`, reason `new` (a first
sighting made a contact), `identity` (a new way an existing contact
appears), `merged`, `unmerged`, `split`, `identity-moved`, `renamed`,
`confirmed`, `profile` (`saveProfile`, or a suggestion accepted) or
`suggested` (`propose`, or a suggestion dismissed),
and `{ reason: 'not-same' }`. A repeat sighting of a known identity emits
nothing.

## Why

The user works across many companies, and the same person reaches them as a
Slack name in one place and a mail sender in another. An address is as good
as an identity gets, so it joins everywhere. A name on one app is the same
person wherever the conversation is filed: one channel of a company's Slack
can belong to another context, and when contexts are set up or changed the
person must not become a second, blank contact that has lost what the user
recorded. Across apps a full name is trusted only inside one context,
because two people may share a name, so across contexts the Hub asks
instead of deciding. A single word (a first name, a nickname) is too weak
to join across apps at all.

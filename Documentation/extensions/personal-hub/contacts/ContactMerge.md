# ContactMerge

`extensions/personal-hub/contacts/ContactMerge.js`

Joins two contacts into one and takes the join back exactly. Used by
[ContactService](ContactService.md) for the user's merges and for the joins
[ContactTidy](ContactTidy.md) makes on its own; every one is logged
([MergeLogRepository](MergeLogRepository.md)).

A merge of `fromId` into `intoId`:

1. Records the removed contact as it was, the first contact's kind,
   profile and name before, and the ids of every identity that moves.
2. Joins the profiles ([ContactProfile](ContactProfile.md) `merge`).
3. Moves ties to contexts the first contact lacks (a moved primary loses
   its flag when the first contact already has one); a tie to a context it
   has is dropped and recorded in full.
4. Points the second contact's relations at the first; one that would tie
   the contact to itself or repeat a tie it has is dropped and recorded.
5. Moves the identities, deletes the second contact, keeps Belongs to on
   the primary tie, and records the first contact after.

An undo puts back the removed contact row, the identities that are still
on the joined contact, the moved ties (with their primary flags) and
dropped ties, the moved and dropped relations, and the first contact's
kind and profile as they were before. Sightings that arrived after the
merge stay with the contact they reached. When the joined contact was
edited after the merge, its profile is kept as it is now and the undo says
so (`profileKept`).

Refused undos: an unknown or already undone merge; a joined contact that
is gone (merged again: undo that one first); a removed contact that
exists again.

## Methods

- `new ContactMerge({ contacts, ties, affiliations, relations, merges,
  now? })`: the [ContactRepository](ContactRepository.md),
  [AffiliationRepository](AffiliationRepository.md),
  [AffiliationService](AffiliationService.md) (for `syncPrimary`),
  [RelationRepository](RelationRepository.md) and
  [MergeLogRepository](MergeLogRepository.md).
- `merge(intoId, fromId)` -> the log row.
- `undo(mergeId)` -> `{ contactId, intoId, profileKept }`.
- `of(contactId)` -> the merges into a contact that can still be undone,
  newest first: `[{ id, fromId, fromName, mergedAt }]`.

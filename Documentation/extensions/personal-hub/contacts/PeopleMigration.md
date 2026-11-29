# PeopleMigration

`extensions/personal-hub/contacts/PeopleMigration.js`

Brings a people memory kept before ties to contexts and the To sort pen up
to date, once. Run by [HubSchema](../HubSchema.md) `ensure` on every start;
it does its work the first time only (setting `schema.people`, version 1).

- The context a contact belonged to (`hub_contacts.context_id`) becomes
  its primary tie in `hub_affiliations`, with no role. A tie that already
  exists is not made twice.
- Every contact the user had described (kind person, a context, or a
  profile that is not empty) is confirmed (`confirmed_at` = its
  `updated_at`), so only people merely seen are left to sort.

On a copy of the owner's database (2026-11-28): 348 contacts, 10 with a
context became 10 primary ties, 14 were confirmed, and a second run
changed nothing.

## Methods

- `run(db)` -> `{ affiliations, confirmed }` made by this run.

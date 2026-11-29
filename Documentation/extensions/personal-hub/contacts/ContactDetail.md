# ContactDetail

`extensions/personal-hub/contacts/ContactDetail.js`

The people and contexts as the People page
([HubPeoplePage](../ui/pages/HubPeoplePage.md)) and the chat's tools
([HubTools](../HubTools.md) `hub_get_contact`) read them. Contexts are
named in every answer.

## Methods

- `new ContactDetail({ contacts, affiliations, relations, graph, contexts
  })`: [ContactService](ContactService.md),
  [AffiliationService](AffiliationService.md),
  [RelationService](RelationService.md), [ContactGraph](ContactGraph.md),
  [ContextService](../context/ContextService.md).
- `index({ query? })` -> `{ people, toSort: { suggestions, unseen,
  unseenMore }, contexts, kinds, pairs }`. `people` are the confirmed
  contacts, `unseen` the others most seen first (150 at most, `UNSEEN`),
  `unseenMore` how many were left out (the least seen; a search finds
  them), `suggestions` the pairs that may be one person with both sides as
  briefs (the evidence). A brief is `{ id, name, kind, role, confirmed,
  contextIds, primaryContextId, describedContextId, seenIn, apps, where,
  count, lastAt }`; `where` is "slack, Vendera; gmail",
  `describedContextId` the context filing gives them from their
  description alone (ContextService `describedContextOf`).
- `person(contactId)` -> `{ contact, affiliations: [tie with contextName,
  color, current], described: { contextId, contextName, color, text } or
  null (the context filing gives them from their description, or a Belongs
  to with no tie, when it is not one of their ties), relations: [{ id, otherId, otherName, is, other }],
  identities: [group with contextName, seenInNames], merges, graph }`
  (identity groups from `ContactService.identityGroups`; the user is named
  "You").
- `context(contextId)` -> `{ context, people: [{ contactId, name, kind,
  role, primary, startsOn, endsOn, current, inferred, described }], graph
  }`: everyone filing treats as belonging to the context, so the list, the
  graph and filing agree. Those tied to it come first (`inferred: false`);
  then, by name, those it is inferred for from their description alone
  (`inferred: true`, `described` the text, "Vendera Employee"), which the
  page offers to make a real tie. None is converted on its own.
- `describedMembers(contextId, contexts?)` -> the contacts filing puts in a
  context from their description alone, by name.

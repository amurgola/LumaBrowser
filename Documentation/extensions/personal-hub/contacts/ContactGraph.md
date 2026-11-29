# ContactGraph

`extensions/personal-hub/contacts/ContactGraph.js`

The neighbourhood of one node, one step out, for the local graph on a
person or context page ([LocalGraph](../ui/pages/LocalGraph.md)). A
whole-network graph is left out on purpose.

- Around a person: the contexts they are tied to (edge label: the role,
  and "primary"), the context their description puts them in when it is
  not one of those (`described`, drawn dashed), the people they are related
  to and the user (edge label:
  what this person is to them), and the six people most often in the same
  conversations (`together`, with `weight`: how many conversations).
- Around a context: its people (edge label: their role), the people it is
  inferred for from their description (`described`, given by
  [ContactDetail](ContactDetail.md)), and the six people most seen there who
  are neither (`seen`, with `weight`).

"The same conversations" are feed items (`hub_threads`) whose participants
include one of the person's names or addresses; the other participants are
looked up as contacts once per app and name.

## Methods

- `new ContactGraph({ contacts, affiliations, relations, threads,
  contexts })`: [ContactService](ContactService.md),
  [AffiliationService](AffiliationService.md),
  [RelationService](RelationService.md),
  [ThreadRepository](../inbox/ThreadRepository.md),
  [ContextService](../context/ContextService.md).
- `aroundPerson(contactId)`, `aroundContext(contextId, { described = [] })`
  -> `{ nodes: [{ id, type: 'person' | 'context' | 'me', label, color?,
  center? }], edges: [{ from, to, kind: 'affiliation' | 'described' |
  'relation' | 'together' | 'seen', label, weight? }] }`.

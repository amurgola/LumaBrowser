# RelationRepository

`extensions/personal-hub/contacts/RelationRepository.js`

Plain queries over `hub_relations (id, from_id, to_id, label, inverse,
created_at)`: labelled ties between two people, or between the user
(`me`, no contact row) and a person. A row reads "to_id is from_id's
label" and "from_id is to_id's inverse". Rules live in
[RelationService](RelationService.md).

## Methods

- `get(id)` -> `{ id, fromId, toId, label, inverse, createdAt }` or `null`.
- `of(nodeId)` -> every tie the node is on, either end; `all()`.
- `insert(row)` -> the tie; `setEnds(id, fromId, toId)` (a merge or its
  undo); `delete(id)`.

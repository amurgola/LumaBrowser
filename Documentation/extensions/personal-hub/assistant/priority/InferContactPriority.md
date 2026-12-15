# InferContactPriority

`extensions/personal-hub/assistant/priority/InferContactPriority.js`

The InferContactPriority judgement (workstream A, P9): whether a contact the user has not ruled on matters more than most, read from the Hub's context: the titles they hold at the user's contexts and how they relate to the user. The rules answer without a model: someone who leads one of the user's contexts (a CEO, a founder, an owner, and the like: `LEADERSHIP`) or is the user's boss, manager or partner (`CLOSE_TIES`, a relation from `me`) is a priority; anyone else is not ("no leadership title at your contexts and no close tie to you"). The reason is clipped to 80 characters so it fits beside the checkbox ("CEO at Northwind"). A priority is a weight on what the person sends, never a decision. Used by [ContactPriorityService](ContactPriorityService.md).

## Methods

- `kind` (INFER_CONTACT_PRIORITY), `messages(input)`, `parse(text)` -> `{ isPriority, reason }`, `fallback(input)`, `label(input)`: the Judgement interface. `input` is `{ contact, affiliations, relations, contexts }`.

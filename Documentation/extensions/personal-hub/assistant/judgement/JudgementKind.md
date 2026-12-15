# JudgementKind

`extensions/personal-hub/assistant/judgement/JudgementKind.js`

Every judgement the assistant asks of a model, with the workstream that writes its Judgement class and the keys its result must carry (a model's answer missing one is not used; the rules answer instead): ClassifyItem (B)          input { item, incident?, context? } -> { severity, messageKind, confidence, needsDetail, questions, whoIsNeeded, neededContactId, affectedSystem, summary } MatchIncident (J)         input { item, candidates: [{ incident, items }], tasks } -> { incidentId, taskId, reason } (both ids null: no match) AssessScope (J)           input { incident, items, newItem } -> { changedPicture, severity, reason } (reason names what was new, for example the second affected user, or why it was an echo) RankHeld (D)              input { held: [{ debriefItem, item, triage, decision, contact }], cap, contextOrder: [contextId, highest first] } -> { order: [debriefItemId], reasons: { debriefItemId: line } } InferContactPriority (A)  input { contact, affiliations, relations, contexts } -> { isPriority, reason } RankBacklog (F)           input { entries: [{ task, facts }], at } -> { order: [taskId], reasons: { taskId: line } }

## Values

`ClassifyItem`, `MatchIncident`, `AssessScope`, `RankHeld`, `InferContactPriority`, `RankBacklog`

## Methods

- `static isComplete(kind, result)`: Whether result is an object carrying every key the kind's result must have.

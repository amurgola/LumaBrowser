# RankBacklogJudgement

`extensions/personal-hub/assistant/judgement/RankBacklogJudgement.js`

The RankBacklog [Judgement](Judgement.md) (workstream F): orders the open tasks, the one most worth doing next first, and words each reason in one plain line. [BacklogRanker](../pulse/BacklogRanker.md) asks it through [AssistantModel](AssistantModel.md) when the facts changed.

Input `{ entries: [{ task, facts }], at }` (facts with the rules' score and reason) -> `{ order: [taskId], reasons: { taskId: line } }`.

## The rules (no model)

Score from [BacklogScore](../pulse/BacklogScore.md), higher first; then the longer-waiting task; then id. The rules' reasons are kept.

## The model

`messages` gives the model the weighing in words (a task too long for the free time never goes ahead of one that fits; a higher context does not beat a more urgent task in a lower one) and one compact fact list per task (id, title clipped to 120, context and its rank, due in days, who waits and whether a priority contact, hand-off, incident, age, size, minutes free, whether it fits, the rules' reason). `parse` reads the JSON reply, keeps known task ids, and keeps non-empty reasons clipped to 120 characters; the ranker appends any id it left out in the rules' order.

## Methods

- `kind`: `RankBacklog`.
- `messages(input)`, `parse(text, input)`, `fallback(input)`.

# RankHeldJudgement

`extensions/personal-hub/assistant/judgement/RankHeldJudgement.js`

The RankHeld [Judgement](Judgement.md) (workstream D): orders the whole held queue at a boundary so the short debrief opens with what matters most now, not what is oldest. [DebriefService](../debrief/DebriefService.md) asks it through [AssistantModel](AssistantModel.md) at every boundary.

Input `{ held: [{ debriefItem, item, triage, decision, contact }], cap, contextOrder: [contextId, highest first] }` (built by [HeldEntries](../debrief/HeldEntries.md)) -> `{ order: [debriefItemId], reasons: { debriefItemId: line } }`.

## The rules (no model)

1. Spam is always last.
2. Content that cannot wait (severity DeadlineRequest or more severe: a deadline, something needed now, a partial or suspected or confirmed outage) comes first, most severe first; at equal severity a priority contact's comes first.
3. Everything else follows: a priority contact's messages first (the flag is weight, so their small talk beats an ordinary request), then by severity.
4. Ties go by context order (an item with no context ranks below all), then age, oldest first, then id.

Severity is the newest triage's, else the decision's, else Informational. The models carry no deadline time, so "deadline" is read through the DeadlineRequest severity. Each reason is a plain line: the severity in words ("Has a deadline", "For your information"), "from a priority contact" when it applies, and "still waiting on detail" when triage needs detail.

## The model

`messages` gives the model the rules above in words, the cap, and one compact fact list per held item (id, kind, sender, whether a priority contact, context rank, severity, message kind, whether detail is needed, the title, triage's summary or the content and the decision's reason, each clipped to 200 characters, and when it arrived). It may move an item when the words show it matters more or less. `parse` reads the last JSON object of the reply (code fences and thinking are skipped), keeps the ids that are held, each once, appends any it left out in the rules' order, and fills a missing reason from the rules. A reply naming no held id is unusable (null), so the rules answer.

## Methods

- `kind`: `RankHeld`.
- `messages(input)`, `parse(text, input)`, `fallback(input)`, `label(input)`.

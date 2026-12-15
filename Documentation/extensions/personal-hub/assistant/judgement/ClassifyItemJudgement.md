# ClassifyItemJudgement

`extensions/personal-hub/assistant/judgement/ClassifyItemJudgement.js`

The ClassifyItem [Judgement](Judgement.md) (workstream B). AssistantModel asks the model, through it, to read one inbound item; [ClassificationRules](../triage/ClassificationRules.md) answer with no model.

Input: `{ item, incident?, context?, followUp?, previous?, people? }` (the frozen `{ item, incident?, context? }` plus the sender's newer message, the result being superseded and the people who could take it). Result: the ClassifyItem keys of [JudgementKind](JudgementKind.md).

- `messages(input)`: a system prompt with the severity scale (ConfirmedOutage never from a person's words alone; a vague report is a SuspectedOutage that needs detail; urgency from the content, never from the sender or the number of messages) and the JSON shape; a user message with the source kind, channel, sender, system, title, text, the newer message, the earlier reading, a machine claim, the open incident and the people list.
- `parse(text, input)`: the last JSON object of the reply (ModelText.json), or null when severity, message kind or who is needed is not a known value. Confidence is clamped to 0..1, at most two questions are kept, and `neededContactId` is kept only when it is one of the people shown.
- `fallback(input)`: ClassificationRules.
- `label()`: "Hub assistant: classify an item".

Triage still settles the answer against the evidence (TriageVerdict), so a model that calls a person's report a ConfirmedOutage cannot confirm it.

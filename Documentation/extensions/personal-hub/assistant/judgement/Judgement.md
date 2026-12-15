# Judgement

`extensions/personal-hub/assistant/judgement/Judgement.js`

Base of one judgement the assistant can ask a model for (see JudgementKind for every kind, its owner and its result shape). A subclass supplies the words and the reading of one kind: messages(input) for the model, parse(text, input) to read its reply (null when unusable), and fallback(input), the deterministic rules that answer with no model at all. fallback must never throw and never call a model: the assistant works fully without one. AssistantModel is the only caller.

## Methods

- `get kind`: A JudgementKind value.
- `messages(input)`: [{ role: 'system' | 'user', content }] for the model.
- `parse(text, input)`: The result read from the model's reply text, or null when the reply is unusable.
- `fallback(input)`: The rules' result for input; deterministic, never throws.
- `label(input)`: The label the model queue shows for the request.

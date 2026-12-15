# AssistantModel

`extensions/personal-hub/assistant/judgement/AssistantModel.js`

The one door from the assistant to a language model: every judgement (classify an item, match it to an incident, assess a change of scope, rank the held queue, infer a contact's priority, rank the backlog) goes through judge() with its Judgement. The model is the one picked for the Hub's assistant slot (personal-hub.assistant; empty: the active provider). With no model service, the model switched off, a failed request, or a reply that does not parse into a complete result, the judgement's own rules answer instead, so every caller always gets a result and the assistant works with no model at all. Never throws for a model failure.

## Construction

`constructor({ llm = null, useModel = () => true } = {})`: llm: the app's LLMService or null; useModel(): whether the user lets the assistant use a model (default yes).

## Methods

- `judge(judgement, input)`: -> { result, method: 'model' | 'rules', error: string | null }. error says why the rules answered when a model was tried; it is null when the model answered or none was tried.

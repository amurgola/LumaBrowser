# FakeAssistantModel

`extensions/personal-hub/assistant/fakes/FakeAssistantModel.js`

Fake AssistantModel: answers judge() with what a test scripted for the judgement's kind (scriptKind(kind, result or function of the input)), as if the model had answered; an unscripted kind falls back to the judgement's own rules, as the real class does with no model. Never runs a model.

## Construction

`constructor()`

## Methods

- `scriptKind(kind, answer)`: Returns the fake for chaining.
- `judge(judgement, input)`

Stands in for [AssistantModel](../judgement/AssistantModel.md). It is for tests and for building against before the real class exists; nothing in the app uses it.

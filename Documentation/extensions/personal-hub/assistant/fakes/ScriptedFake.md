# ScriptedFake

`extensions/personal-hub/assistant/fakes/ScriptedFake.js`

Base of the assistant's fakes: records every call (calls, callsOf), answers a method with what a test scripted (script(method, value or function of the arguments)) or else with the fake's own simple default, and emits the events the contract promises when it was given a bus. Fakes keep plain in-memory state and never touch a database, a model or the network.

## Construction

`constructor({ bus = null, now = () => new Date() } = {})`: bus: AssistantEventBus or null; now() returns a Date.

## Methods

- `script(method, answer)`: Later calls of method return answer, or answer(...args) when it is a function. Returns the fake for chaining.
- `callsOf(method)`: The argument lists of every call of method, in order.

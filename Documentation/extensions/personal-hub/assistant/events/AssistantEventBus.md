# AssistantEventBus

`extensions/personal-hub/assistant/events/AssistantEventBus.js`

The in-process dispatcher the assistant's events travel on. subscribe(name, handler) and subscribeAll(handler) return an unsubscribe function; emit(name, payload) checks the name and the payload's keys against AssistantEvents, turns models into plain objects, and calls every subscriber in subscription order. A subscriber that throws, or whose promise rejects, is reported to onError and never stops the others. Handlers run synchronously; one that returns a promise is not awaited.

## Construction

`constructor({ onError = null } = {})`: onError(error, { name, payload }) hears a failing subscriber; the default logs it.

## Methods

- `subscribe(name, handler)`: handler(payload, name). Returns the unsubscribe function.
- `subscribeAll(handler)`: handler(payload, name) for every event (the work log, the renderer relay).
- `emit(name, payload = {})`: Throws for an unknown name or a payload missing a required key (both are programming errors); returns the plain payload the subscribers received.

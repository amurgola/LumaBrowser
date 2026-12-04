# ModelStatusNotifier

`app/events/ModelStatusNotifier.js`

Turns the model supervisors' `state-change` events into entries in the
renderer's notification log.

## Methods

- `new ModelStatusNotifier(notify)`; `notify(message, type, key)` is
  `AppContext#notifyModelStatus`. The key is `model-status:<kind>` for the
  Loading, ready and unloaded lines, so the shell's notification dock keeps one
  line per model slot and counts it once; a failure has no key, so a retry's
  Loading line does not replace it.
- `watchAll(services)` watches the LLM server, speech-to-text, image generate,
  edit and video slots, music and grounding supervisors (kinds `LLM model`,
  `voice recognition model`, `image model`, `image-edit model`, `video model`,
  `music model`, `visual grounding model`). The fit tester's throwaway
  supervisor is never watched.
- `watch(server, kind)` false for a missing server.
- `ModelStatusNotifier.labelFor(server, kind)`: `<kind> "<plan.modelName or modelId>"`,
  else the kind.
- `ModelStatusNotifier.entryFor(event, label, kind)`: `starting` -> `Loading <label>...`
  (info), `ready` -> `<label> ready` (success), `idle` -> `<label> unloaded`
  (info), each with `key: keyFor(kind)`; `error` -> `<label> failed to load[: <error>]`
  (error, no key); other states null.
- `ModelStatusNotifier.keyFor(kind)`: `model-status:<kind>`.

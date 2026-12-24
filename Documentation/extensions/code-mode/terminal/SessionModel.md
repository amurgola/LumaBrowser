# SessionModel

`extensions/code-mode/terminal/SessionModel.js`

The model one terminal or IDE session answers with: its agent's pinned model when the agent has one, else the model
the person picked for the session, else the app's default. It is worked out again before every turn, so a session
that follows the default uses the model LumaBrowser is set to now. Before 2026-12-24 the model was fixed at `hello`:
an IDE kept answering with the model the app had at that moment (and switched the local server back to it) until the
IDE was restarted.

## Methods

- `new SessionModel({ getRouter, getAgentManager })`; fields `ref` (the model now), `choice` (the picked ref or
  null), `agent`.
- `open(agent, storedChoice)` -> the ref, null when no model is set up. `storedChoice` is the pick kept on the
  conversation being resumed; null leaves the session's own pick, so a new conversation on the same connection
  keeps it.
- `follow()` -> true when the model is another one than before.
- `choose(ref)` -> `[code, message]` when refused (`model-pinned`: the agent pins its own; `no-such-model`), else
  null. The session sends a refusal on as a `model` frame with `refused` and `code`. `ref` null follows the app's default again.
- `state()` -> `{ model, modelLabel, modelChosen, modelPinnedBy }` (the `model` frame, and part of `ready`).
- `listing()` -> the `models` frame: `{ models, defaultRef, ...state() }` ([TerminalModels](TerminalModels.md) rows).

A pick the list no longer has gives way to the default and counts again once the model is back.

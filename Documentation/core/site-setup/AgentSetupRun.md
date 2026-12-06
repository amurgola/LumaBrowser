# AgentSetupRun

`core/site-setup/AgentSetupRun.js`

A site setup carried out by the user's default model: one hidden conversation
in the `site-setup` chat mode ([SiteSetupMode](SiteSetupMode.md)), pinned to
the user's tab, whose turn events become what the island shows (what the model
is doing, a step only the user can do, the closing sentence). Extends
[SiteSetupRun](SiteSetupRun.md).

## Methods

- `new AgentSetupRun({ offer, tab, report, getRouter, model, plan })`:
  `getRouter()` answers the chat router; `model` is a
  [SiteSetupModel](SiteSetupModel.md)`.current()` result; `plan` holds the
  steps the user agreed to.
- `conversationId`: the hidden conversation's id while the run is live, else
  `null`.
- `start()`: reports `running` ("Starting"), reads the offer's spec
  (`await offer.agent(tab)`, keeping only tools with a `name` and a `handler`),
  creates the conversation
  (`{ title: 'Setup: <label>', modelRef, toolsEnabled: true, choicesEnabled: false, mode: 'site-setup', hidden: true }`,
  meta `{ mode, data: { offerId, tabId } }`), starts the turn with
  `router.chat({ conversationId, modelRef, messages, userMessage, agent: true, tools: true, choicesEnabled: false, send })`
  where the user message is [SiteSetupPrompt](SiteSetupPrompt.md)`.START_MESSAGE`,
  and waits for the turn to end. A refused turn (`{ success: false, error }`),
  a missing router (`NOT_READY`) or a throwing offer fails the run. The
  conversation is deleted afterwards in every case.
- `turn()`: what the mode returns for this run's turn:
  `{ systemPrompt, tools, toolNames, withheld }`. The prompt is built from the
  offer's label and source, the tab's address, the plan's steps and the spec's
  instructions; `tools` are the offer's tools without their `activity`;
  `withheld` are the page tools the spec's `withhold` takes away.
- `stop()`: aborts the turn (`router.abort()`) and fails with "Stopped.".
- `answer(action, text = '')`: only while a question waits. `'stop'` stops the
  run. `'submit'` hands the trimmed text to the spec's `input.handler(text, tab)`
  (refused when the spec has no `input` or the text is empty): a result with
  `success` finishes the run with its `message` (else `DEFAULT_DONE`) and lets
  the model's turn go; a refusal or a throw keeps the question on the island
  with the reason (`error`, else `NOT_TAKEN`) above it. Anything else calls
  `router.respondTakeover('continue')`. Returns whether it was taken.
- `onEvent(type, payload)`: the turn's event stream. `delta` and `rollback`
  build the text; `tool` with phase `run` clears the text and reports the
  activity from [SetupActivityText](SetupActivityText.md), or, for
  `ask_user_takeover`, reports
  `{ phase: 'needs-user', question, message: '', activity: '', input }` (the
  tool's `reason`, else `DEFAULT_QUESTION`; `input` is the spec's
  `{ label, placeholder }` or `null`); the takeover tool's `done` goes back to
  `running`; `error` fails with its message; `done` finishes with the text
  (else `DEFAULT_DONE`), or fails with "Stopped." when aborted.

## Why

- A hidden conversation in a core-registered mode, on the Luma Live pattern
  ([OnDemandService](../on-demand/OnDemandService.md)): there is no extension
  API to start a tool-using turn, and opening the chat would switch to the
  pinned chat tab and hide the very tab being driven. Progress goes to the
  island instead.
- The conversation is deleted when the run ends, so nothing the model read on
  the page is kept.
- Words between tool calls are the model thinking aloud. Only what follows the
  last tool call is its closing sentence, so the text is cleared on every call.
- `router.chat` supersedes a chat turn that is in flight, as Luma Live does.
- What the user types on the island goes to the offer's own handler in the
  main process and never into the conversation: the box exists for secrets (a
  token the user created themselves), and the model has no use for them. Once
  the offer has taken the text the setup is done, so the turn is aborted
  instead of being told to carry on.

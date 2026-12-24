# SideCompletion

`core/llm-server/chat/router/SideCompletion.js`

One-shot side completions for extension chat modes and AI-fill fields (`context.chat.complete` and its streaming twin).

## Methods

- `new SideCompletion({ dispatch, models })`; `models` is a ChatModelList.
- `complete({ messages, temperature = 0.2, modelRef, timeoutMs = 30000, noThink = false, images = [], trace = null, signal = null })` resolves `{ text }` or `{ error }` (`messages is required`, `No model configured.`, `complete timeout`, the model's error), or `{ error: 'complete aborted', aborted: true }` once `signal` aborts (never retried; the stream is torn down so the slot frees at once). The roleplay reaction passes its [ReactionScope](../../../../extensions/roleplay-mode/pipeline/ReactionScope.md) signal, so a regenerate does not queue behind a stale stage call. `noThink` applies `ThinkingOff.resolve` (body knobs and in-message directive). Image attachments are filtered with `MessageImages.imagesOf`. The trace tag defaults to `{ conversationId: null, callType: 'side' }`. Up to `ATTEMPTS` (3), `RETRY_DELAY_MS` apart, while the error is transient.
- `completeStream({ messages, temperature = 0.9, modelRef, timeoutMs = 300000, noThink = false, images = [] }, ext)` returns `{ abort }` synchronously (`images` as for `complete`: image attachments only, on the newest user turn when the model can see); `ext.onDelta`, `ext.onReasoning`, `ext.onDone(fullText)`, `ext.onError(err)`. An abort ends as `onDone` with the partial text. Argument errors go to `onError` with a no-op handle.

## Why

Bug M14: noThink must send both levers, because some Qwen templates ignore the body knobs. Never persisted and never touching the in-flight turn, so a mode's post-turn reaction cannot disturb the chat.

## Changes (2026-11-09, helper model)

`complete` takes `responseFormat` (an OpenAI `response_format` object, a JSON schema): it rides the extra beside the reasoning-off knobs, and llama-server decodes under its grammar so a bookkeeping call's JSON parses whatever model answers.

## Temperature (2026-11-12)

`complete` sends `extra.pinTemperature`, so the caller's temperature (0.2 by
default) is the one used. A model family that publishes a sampler (temperature
1.0 for the Qwen family) used to replace it; the family's other knobs still
apply (`FamilySampler`).

## Early stop and reply cap (2026-12-23)

`complete` takes `stopWhen(textSoFar)` (passed to [CollectedCompletion](CollectedCompletion.md): true ends the reply there with that text) and `maxTokens` (a positive number rides the extra as `maxTokens`, which caps a local model's reply; a remote API is not sent it and relies on the stop). The editor's suggestion tool uses both, as it needs only the start of a reply.

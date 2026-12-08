# AnthropicRequestBody

`core/llm-service/providers/anthropic/AnthropicRequestBody.js`

Builds the Messages API request body.

## Methods

- `build(messages, options, model, stream)` returns `{ model, messages,
  max_tokens, stream?, system?, thinking?, output_config?, tools? }`.
  `options.tools` (OpenAI function schemas) become `{ name, description?,
  input_schema, eager_input_streaming: true }`; entries without a name are
  dropped, and no field is sent for an empty list. Messages go
  through [AnthropicMessageConverter](AnthropicMessageConverter.md);
  `max_tokens` through `AnthropicModelLimits.resolveMaxTokens`. On adaptive
  models: `thinking: { type: 'adaptive', display: 'summarized' }` plus
  `output_config.effort` when one applies (`xhigh` becomes `high` on 4.6).
  Prompt caching: `system` is sent as one text block carrying
  `cache_control: { type: 'ephemeral' }`, and the last block of the last message
  carries the same marker (a string content becomes the one text block it
  stands for; an empty one gets no marker). Earlier messages are left as they
  are, and the caller's messages are never changed.
- `effortFromOptions(options)`: `options.reasoningEffort`, else
  `chatTemplateKwargs.reasoning_effort` (one of low, medium, high, xhigh,
  max), else `'low'` for `enable_thinking: false` or `reasoningBudget: 0`,
  else null (model default).

## Why

`temperature` is never sent: deprecated on Claude 4.x, rejected on the 5 family.
The summarized display is requested because the default streams empty
thinking text, which the user sees as a dead bubble. A "no think" request maps
to the lowest effort rather than disabling thinking: on claude-opus-5 disabled
thinking sometimes writes tool calls as visible text. Eager input streaming is
asked for on every tool so a large parameter (a file body) streams in
fragments the pending card can show, instead of arriving whole at the end.

Prompt caching (2026-12-07) uses two explicit breakpoints, the usual pair for
an agent loop. The system marker covers the tools as well, since they render
before it. The last-message marker is what the next step reads back as its
prefix, and each request moves it forward (within the API's 20-block
lookback, an agent step adds two messages). Explicit markers rather than the
top-level automatic `cache_control` field, which some gateways reject. The
default 5-minute TTL fits: agent steps start seconds apart, and each read
refreshes it. A prefix under the model's cacheable minimum is silently not
cached, so short side calls pay nothing extra. Measured by replaying four
consecutive traced agent steps on claude-fable-5-2: the first wrote 24401
tokens, each later one read the whole previous prompt (24401, 27304, 33928)
and paid for 4 uncached input tokens plus the new messages. Before this every
step paid full input price for the whole prompt.

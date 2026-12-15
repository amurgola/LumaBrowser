# AiChatBridgeRunner

`extensions/ai-chat/AiChatBridgeRunner.js`

Runs every AI Chat request (`ai_chat_run`, `POST /api/ai-chat/run`, and the
`run()` API timed-tasks calls) as a headless turn of the same
[AgentChatBridge](../../core/llm-server/chat/AgentChatBridge.md) the chat,
scheduled tasks and triggers use, captured by
[CapturedBridgeRun](../../core/llm-server/chat/schedulers/CapturedBridgeRun.md).
So an AI Chat run gets the chat's parser
([RunToolCallParser](../../core/llm-server/chat/bridge/parsing/RunToolCallParser.md):
off-format calls such as `<tool_call>{...}` are recovered, a botched one is
re-prompted instead of becoming the final answer), tool pipeline, approval
policy and tool catalog.

## Methods

- `new AiChatBridgeRunner({ llm, getRouter, Bridge })`: `llm` is the
  LLMService (for the navigator slot); `getRouter` defaults to
  `ExtensionGlobals.chatRouter()`; `Bridge` is a test seam (AgentChatBridge,
  required lazily). One private bridge is built on first use: the router's own
  belongs to the interactive chat.
- `run(options)`: `options` from [AiChatRunRequest](AiChatRunRequest.md).
  Resolves the AgentRunner result (`finalResponse`, `tabId`, `createdTab`,
  `openedTabIds`, `iterations`, `durationMs`, `toolCalls`, `steps`,
  `systemPrompt`, `summary`, `screenshot`, `error`, ...); never rejects. Without a
  chat router or agent deps: `{ finalResponse: '', toolCalls: [], steps: [],
  iterations: 0, error: NOT_READY }`. A capture failure (the hard ceiling, a
  thrown run) is the result's `error`.

## Bridge options

- `modelRef`: the navigator slot (`ai-chat.navigator`) as `provider::model`
  when the user picked a model for it (`explicit`), else the router's
  `resolveModelRef(null)` (last used, else the Settings default LLM). The
  bridge needs a resolved ref: a null one fails the run with `Malformed modelRef "null"`.
- `messages`: the prompt as one user message; `conversationId` null (nothing is
  stored), `temperature` 0.2.
- `allowedTools`: the router's `resolveAllowedTools(null, deps)` (the chat's
  global denylist; the full catalog when unrestricted), narrowed to the
  caller's `tools` when given, never `ai_chat_run` (a run may not start itself).
- `modeSystemPrompt`: the caller's `systemPromptAppend`.
- `pinnedTabId`: the caller's `tabId` (never closed); without one the bridge
  makes a lazy work tab.
- `keepTabs`: `autoCloseTab === false`; `includeScreenshot` passed through.
- `agentBudget`: `{ userMaxIterations: maxIterations, userTimeoutMs: timeout }`,
  so the caller's numbers are the budget rather than a floor the chat's
  defaults raise ([AgentBudget](../../core/llm-server/chat/bridge/AgentBudget.md)).
- The capture's hard ceiling is the timeout plus `SETTLE_GRACE_MS` (60 s), so
  the loop's own timeout, with its partial result, normally ends the run.

## Why

Until 2026-12-15 AI Chat built a bare AgentRunner on `context.llm`, whose
`browserTools` is the strict ```tool fence parser only. A model that wrote a
call in its native `<tool_call>` form had the call taken as the final answer and
the run ended early. Running through the bridge removes that separate path.

## Differences from the bare AgentRunner it replaced

- The bridge skips AgentRunner's one-line run summary request (CompletionDriver),
  so `summary` is no longer a separate model call.
- The run sees the chat's tool catalog (minus the global denylist) rather than
  the browser tools alone, and the chat's approval policy (non-interactive).

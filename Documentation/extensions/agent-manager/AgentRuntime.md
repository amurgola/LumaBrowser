# AgentRuntime

`extensions/agent-manager/AgentRuntime.js`

Runs a stored agent as a "micro-LLM" on a scoped AgentChatBridge run.

## Methods

- `new AgentRuntime({ getRouter = ExtensionGlobals.chatRouter, Bridge = null })`
  (`Bridge` defaults to core AgentChatBridge, required lazily per run).
- `runTurn({ agent, messages, images?, emit?, signal?, allowMemory = true })` -> `{ text, error, artifacts }`.
  Errors, never throws: `No agent supplied`, `LLM chat router is not available yet`,
  `No model is configured for this agent`, a failed start or rejected run.
  One fresh `bridge.run` with: the agent's model or the router default (also the default when the agent's pinned model is gone:
  the installed models are read again first, then [AgentModels](AgentModels.md)`.isGone` decides, so
  a delegated agent degrades as "Chat with agent" does instead of failing),
  `deps: router.getAgentDeps()`, temperature 0.4, a phantom `agent:<id>:<stamp>`
  conversation, the knowledge grant ([AgentKnowledgeGrant](AgentKnowledgeGrant.md):
  allow-list, persona plus KB note, `kbScope`), images, and
  [AgentRunSink](AgentRunSink.md) hooks. An AbortSignal-like `signal` aborts
  the run (already aborted or later).

An agent the user opted in to memory gets a
[MemoryGrant](../../core/memory/MemoryGrant.md) over `__lumaMemoryService`: its tools
join the allow-list and `extraTools`, its note ends the agent's prompt.
`allowMemory: false` rules that out for a run made for someone else
([AgentMcpTools](AgentMcpTools.md) inside a guest's turn). Runs started through the
extension's REST route or an external MCP client do not set it, so an opted-in agent
has memory there too.

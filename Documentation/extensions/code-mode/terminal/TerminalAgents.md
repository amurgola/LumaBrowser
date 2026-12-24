# TerminalAgents

`extensions/code-mode/terminal/TerminalAgents.js`

The stored agents as the terminal sees them, through agent-manager's published
`{ listAgents, buildTurn }`.

## Methods (static)

- `resolve(agentManager, nameOrId)` -> the agent by id, else by name
  (case-insensitive, trimmed), else null.
- `turnOf(agentManager, agentId)` -> its per-turn config or null (also on throw).
- `pinOf(agentManager, agent)` -> the model the agent is pinned to, or null.
- `listing(agentManager, router)` -> `{ agents: [{ id, name, description, model, modelLabel, tools, kbDocs }],
  defaultModel, defaultModelLabel }` (`model` is the agent's pin or the default, `modelLabel` its name from
  [TerminalModels](TerminalModels.md); `tools` the grant count).

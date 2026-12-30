# AgentCard

`extensions/agent-manager/ui/AgentCard.js`

One agent as a ResonantJs row template (`agentCard`), registered on the [AgentsTab](AgentsTab.md) view.

## Members

- `AgentCard.TEMPLATES`: the card with `data-agent-id` (what an alert about the agent points at), name,
  description, the chips (`chip` template in `.am-card-meta`) and Edit / Export / Delete, calling the view's
  `edit`, `exportAgent`, `deleteAgent` handlers with the row.
- `AgentCard.row(agent, modelLabel)`: `{ key, id, name, description ("No description" when empty), chips (model,
  "N tool(s)", "N knowledge doc(s)" when any, "uses memory" when the agent is opted in) }`.
- `AgentCard.plural(n, word)`.

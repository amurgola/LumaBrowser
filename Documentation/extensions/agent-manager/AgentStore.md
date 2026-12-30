# AgentStore

`extensions/agent-manager/AgentStore.js`

Persists custom sub-agents as one JSON list under `agentManager.agents`.
Extends [JsonCollectionStore](../../core/database/JsonCollectionStore.md).

## Methods

- `new AgentStore(rawDb)`; `AgentStore.STORAGE_KEY`.
- `get(idOrName)`: by id, else case-insensitively by trimmed name; null otherwise.
- `create({ name, description?, systemPrompt?, tools?, modelRef?, memory? })`: name
  required and unique (`Agent name is required`, `An agent named "<n>" already exists`);
  id `<slug>-<6 chars>`; non-string tools dropped; `modelRef` null means the app default;
  `memory` (whether the agent may use the user's [memory](../../core/memory/MemoryService.md))
  is false unless it is literally `true`.
- `update(id, patch)`: `Agent not found`; renames are trimmed, non-empty and
  unique; `'modelRef' in patch` (even null) resets the pin; `'memory' in patch` sets the opt-in; bumps `updatedAt`.
- `list()`, `delete(id)` from the base.

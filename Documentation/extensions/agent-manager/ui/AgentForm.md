# AgentForm

`extensions/agent-manager/ui/AgentForm.js`

The create/edit form markup, bound to the [AgentsTab](AgentsTab.md) view's `form` draft, and the draft logic.

## Members

- `AgentForm.TEMPLATE`: a `.luma-form` shown while `formOpen`: title, name, description, system prompt, the
  model select (`res-options="modelOptions"`), the grouped tool picker (templates `amToolGroup`, `amTool`: one
  two-way checkbox per tool, `data-tool` naming it; "No tools available." when there are no groups), the
  "Let this agent use my memory" checkbox (`memory`, `MEMORY_LABEL`; off unless switched on), the
  [AgentKnowledgeSection](AgentKnowledgeSection.md) markup, the error line, Cancel and Save / Create agent.
- `AgentForm.TEMPLATES`: the tool and knowledge-document templates.
- `AgentForm.draft({ agent, models, defaultRef, toolGroups, modelLabel })`: `{ title, submitLabel, name,
  description, systemPrompt, modelRef, modelOptions, toolGroups: [{ key, label, tools: [{ key, name, label,
  checked }] }], memory, kbSaved, kbDocs, error }`. The model options are "App default (<default label>)", each model, and
  the agent's pinned model as "Unavailable: <ref>" when the list no longer has it (selected, so the form shows
  what is saved, and disabled so it cannot be picked again).
- `AgentForm.collect(draft)`: `{ patch: { name, description, systemPrompt, modelRef (empty is null), tools, memory } }`
  or `{ error: 'Name is required.' }`.

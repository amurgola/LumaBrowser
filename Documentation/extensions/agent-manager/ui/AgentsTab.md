# AgentsTab

`extensions/agent-manager/ui/AgentsTab.js`

The "Agents" tab: sub-agents with import/export and a create/edit form, drawn as one
[ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md). State: `loadError`, `formOpen`, `form`
(the [AgentForm](AgentForm.md) draft), `notices` (zero or one shared `notice` entry, class `am-notice`), `agents`
(rows from [AgentCard](AgentCard.md)`.row`, keyed by id, so a refresh keeps each card's element).

## Methods

- `new AgentsTab(el, api)`, `mount()`: injects `<link id="am-css">`, mounts the view, refreshes.
- `settled()`: a promise for the moment the pane shows every change.
- `refresh()`: `list`, `tools` and `api.llmDiagAPI.listModels()` in parallel; a failure shows only
  "Failed to load agents: <message>".
- `openForm(agent | null)`: shows the form, then loads `kb.list` for an existing agent into its
  [AgentKnowledgeSection](AgentKnowledgeSection.md). `closeForm()`. `saveForm(draft)`: `update` or `create`;
  errors inline.
- `deleteAgent(id)` (alerts "Delete failed: ..."; the card's Delete asks "Delete agent "X"?" first),
  `exportAgent(agent)`, `importAgent()` (title "Imported "X" with N knowledge docs", warnings as lines; a failed
  export or import is `bad`, an import with missing pieces `warn`). The notice's close button clears it.
- `modelLabel(ref)`: "App default", the model label, or "Unavailable: <ref>" for a pinned model the list no
  longer has.

A knowledge-base change rewrites the edited agent's card chips without a refetch. The empty sentence shows while
there is no agent and the form is closed.

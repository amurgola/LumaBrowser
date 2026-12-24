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

## Changes (2026-12-24)

`openRequested()`: opens the form of the agent the chat page asked to edit ([AgentEditRequest](AgentEditRequest.md)),
on a fresh list, and scrolls the form into view; nothing when no request waits or the agent is gone. It runs once the
list has loaded on `mount()` and whenever the request's window event arrives. A tab whose pane has left the page
stops listening, so it cannot take a request meant for the tab on show.

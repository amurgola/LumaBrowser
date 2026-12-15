# AssistantContext

`extensions/personal-hub/assistant/models/AssistantContext.js`

The working memory the assistant consults on every tick and every new item: the open board, the waiting list, parked tasks, open incidents, recent items with their decisions, the ranked backlog and the focus session.

## Fields

- `board`: `listOf(HubTask)`
- `waiting`: `listOf(Delegation)`
- `parked`: `listOf(HubTask)`
- `openIncidents`: `listOf(Incident)`
- `recent`: `listOf(RecentItem)`
- `backlog`: `listOf(BacklogEntry)`
- `focus`: `record(FocusSession)`
- `builtAt`: `time({ required: true })`

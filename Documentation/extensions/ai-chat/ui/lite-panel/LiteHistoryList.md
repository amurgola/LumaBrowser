# LiteHistoryList

`extensions/ai-chat/ui/lite-panel/LiteHistoryList.js`

The rows of the side panel's conversation history (`aiHistoryItem` in
[LitePanelTemplates](LitePanelTemplates.md); "No conversations yet." is its empty
state).

## Methods

- `LiteHistoryList.rows(conversations, activeId)`: one row per conversation keyed by its
  id: `{ key, id, title ("New chat" fallback, also the tooltip), time (updatedAt as a
  local HH:MM), active }`.

## Globals

None.

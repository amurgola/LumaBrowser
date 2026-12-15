# AiChatMarkup

`extensions/ai-chat/ui/AiChatMarkup.js`

Static markup of the AI Chat extension, with the ResonantJs bindings of the views
over it ([AiChatSettingsTab](AiChatSettingsTab.md), [LitePanel](lite-panel/LitePanel.md),
[LiteConfirm](lite-panel/LiteConfirm.md)).

## Fields

- `SETTINGS_HTML`: system prompt (`#ext-ac-systemPrompt`), navigator model
  (`#ext-ac-modelSelect`), Export All (`#ext-ac-exportBtn`).
- `CHAT_PANEL_HTML`: `#aiChatPanel` with the `data-resize="ai-chat"` handle,
  header (`#aiChatModel`, `#aiChatTools`/`#aiChatToolsPop`, `#aiChatContext`,
  `#aiChatStatus`, `#aiChatNewConversation`, `#aiChatClear`, `#aiChatClose`),
  history (`#aiChatHistoryList`), thread (`#aiChatMessages`), the running background
  tasks line (`#aiChatJobs`, hidden while nothing runs) and composer
  (`#aiChatInput`, `#aiChatSend`, `#aiChatStop`).
  `#aiChatMessages` holds the no-model notice (shown while not `configured`) and the
  thread list (`.ai-lite-contents`, `display: contents`).
- `CHAT_MODALS_HTML`: the delete confirmation `#aiChatConfirmModal`.
- `INPUT_PLACEHOLDER`, `NO_MODEL_PLACEHOLDER`, `NO_MODEL_TEXT`: the composer's words,
  with and without a model.

The ids are a contract with the shell (overlay selectors, the resize registry,
the toolbar `#aiChatToggle`/`#aiChatStateDot` it owns) and the panel CSS.

# AiChatSettingsTab

`extensions/ai-chat/ui/AiChatSettingsTab.js`

The AI Chat settings tab: a ResonantView over the tab's markup
([AiChatMarkup](AiChatMarkup.md) `SETTINGS_HTML`), with `systemPrompt`, `slotRef` and
`slotOptions` and the handlers `savePreferences`, `saveModelSlot`, `exportAll`.

## Methods

- `new AiChatSettingsTab({ container, ipc, getChatApi })`: the registered container.
  `getChatApi()` returns the side panel's chat api or null.
- `bind()`: mounts the view (model select change -> `saveModelSlot`; system prompt
  change -> `savePreferences`; Export All -> `exportAll`).
- `load()`: `ext.ai-chat.getPreferences` fills the prompt, then fills the
  model select from
  `llmSlotAPI.getAllAvailableModels()` with `getSlotConfig('ai-chat.navigator')`
  selected (value `providerId::modelId`), as
  [SlotModelOptions](../../../core/llm-server/ui/js/models/SlotModelOptions.md) words it
  (`slotOptions`); a saved model that is gone shows as a selected, disabled
  "Unavailable: <model>", and a choice no option carries shows the default.
  On save `SlotModelOptions.parse` splits at the first `::` only, since a paired
  computer's model id has one of its own (`local::Qwen3-8B`).
- `savePreferences()`: `ext.ai-chat.savePreferences({ systemPrompt })`.
- `saveModelSlot()`: `setSlotConfig(SLOT_ID, provider, model)`, or
  `clearSlotConfig(SLOT_ID)` for the default option.
- `exportAll()`: [ConversationExport](ConversationExport.md)`.download(api)`;
  logs "chat panel is not loaded" when there is no panel.

Every failure is logged (`ai-chat: ...`), never thrown. There is no "Clear
All": the store is shared with the LLM tab.

## Globals

Reads `window.llmSlotAPI` (preload). IPC: `ext.ai-chat.getPreferences`,
`ext.ai-chat.savePreferences`.

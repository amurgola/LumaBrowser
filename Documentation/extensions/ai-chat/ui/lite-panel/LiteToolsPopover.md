# LiteToolsPopover

`extensions/ai-chat/ui/lite-panel/LiteToolsPopover.js`

The side panel header's per-chat tool checklist: the same catalog and `disabled_tools`
list the LLM tab's gear panel edits, written into the panel view as `toolEntries`
(`aiToolEntry` by `kind` in [LitePanelTemplates](LitePanelTemplates.md)) in the popover
under the Tools button (`toolsOpen` gives the popover `open` and the button `is-open`).
Globally denylisted tools are hidden here.

## Methods

- `new LiteToolsPopover({ view, api, getDisabled, onToggle })`.
- `isOpen()`, `toggle()` (opening loads the catalog), `close()`.
- `toggled(entry)`: a checkbox changed (its `enabled` is written); calls
  `onToggle(name, enabled)`.
- `refreshIfOpen()`: lists again when open (the open conversation changed).
- `load()`: "Loading tools..." until the first catalog arrives
  (`api.chat.agentTools()`), "Tools are not available yet." when it fails.
- `render()`: the entries, or "No tools are enabled for this install.".
- `LiteToolsPopover.entries(catalog, disabled)`: a `group` heading per group with a tool
  left, then its `tool` entries, ticked unless the chat disabled them.

## Globals

None.

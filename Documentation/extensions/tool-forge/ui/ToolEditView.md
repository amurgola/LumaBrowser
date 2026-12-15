# ToolEditView

`extensions/tool-forge/ui/ToolEditView.js`

The edit view of [MyToolsTab](MyToolsTab.md) as a ResonantJs row template (`toolEdit`), drawn from one row: the
tool being edited.

## Members

- `ToolEditView.TEMPLATE`: back link "<- My Tools" and the status chip, the notice (`notices`), the Settings form
  (template `tfSetting`: password for secrets, placeholder "(set)" or "Not set", "Save settings"; shown when the
  tool has config slots), the Code section with the `[data-tf-editor]` Monaco host (hidden for a
  `[data-tf-editor-failed]` "Code editor unavailable." line while the row's `editorFailed` is set), the collapsible Definition
  (label, description, allowed hosts, the [ToolSlotEditor](ToolSlotEditor.md) rows, input schema JSON) and the
  action bar (test args, Test, Save draft, Publish disabled with a tooltip until a test passes).
- `ToolEditView.row(tool, canPublish)`: `{ key, name, status, statusClass, notices, settings, label, description,
  hosts, slots, schema, testArgs, canPublish, publishBlocked }`.
- `ToolEditView.collectPatch(row, code)`: `{ label, description, allowedHosts, inputSchema, configSlots, code }`;
  throws "Input schema is not valid JSON: ..." on a bad schema.
- `ToolEditView.collectSettings(row)`: only the filled values, by slot key.
- `ToolEditView.refreshSettings(row, tool)`: placeholders from the tool's config status, boxes emptied.

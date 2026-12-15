# ExtensionConfigView

`core/shell/ui/settings/ExtensionConfigView.js` (ES module)

Shows one extension's configuration: its own settings page under the header, or a default metadata panel (with a link to the LLM tab's Setup when that is where it is configured).

## Methods

- `new ExtensionConfigView({ host, meta, settingsEntries, hooks, fileActions, onBack, onOpenTab, onShown })`:
  one ResonantView on `host` (the Extensions pane's configuration host) with
  the [ExtensionConfigHeader](ExtensionConfigHeader.md) markup, the save note,
  the page host and the default panel.
- `show(extensionId)`: a page that owns a top-level tab opens that tab
  (`onOpenTab`) instead. Otherwise, with a page, the extension's page element
  is moved into the page host (`res-scope`, so the extension's own markup is
  left alone), the title is the row name and a different page label becomes
  a badge; a page with its own Save button gets "This page saves when you
  click Save."; `onActivate` runs. Without one: Version, Identifier and
  Location rows, and either "This extension has no settings of its own..." or
  "Open in the LLM tab" (`core.llmServer.openSetup(null)`, then Settings
  closes). `onShown()` then hides the list.
- `hide()`: back to the list (the page element stays in the host, hidden).

## Globals

Reads `window.ipcBridge.invoke`.

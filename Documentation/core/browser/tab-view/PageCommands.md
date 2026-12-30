# PageCommands

`core/browser/tab-view/PageCommands.js`

The commands on the page a tab shows, whichever way they were asked for: a shortcut
([TabAcceleratorActions](TabAcceleratorActions.md)), the page's right-click menu
([MenuTab](../../shell/context-menu/MenuTab.md)) or the chrome (`tab-view:page-command`).

## Methods

- `new PageCommands({ registry, channel, savePageAs, createTab })`.
- `run(tabId, command)` -> `{ success }`:
  - `view-source`: the source in a new tab right after the page, same window and partition
    ([ViewSource](../ViewSource.md)).
  - `save-page`: [SavePageAs](SavePageAs.md).
  - `copy-address`: the address to the clipboard, then the action `address-copied` to the tab's window, which shows
    [AddressNote](../../../ui/shell/omnibox/AddressNote.md).

Internal tabs (the LLM tab, the Dashboard) and silent tabs have none of them.

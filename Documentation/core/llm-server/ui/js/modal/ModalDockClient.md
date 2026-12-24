# ModalDockClient

`core/llm-server/ui/js/modal/ModalDockClient.js`

A page's side of minimising a modal to the app window's bottom rail. It keeps the page's minimised modals, reports
the whole list to the app whenever it changes (`llmDiagAPI.modalDock.set`), and runs a modal's own `restore()` or
`close()` when its chip is clicked there (`modalDock.onAction`).

## Using it from a modal

```js
const dock = ModalDockClient.of(api);            // one client per page
if (dock.available) showTheMinimizeButton();
const chipId = dock.add({ title, restore: () => this.restore(), close: () => this.close() });
dock.remove(chipId);                             // in restore() and in close()
```

The modal hides itself when it minimises and keeps everything it holds; the rail only has its title. `restore()`
and `close()` remove the chip themselves, so a click on the rail and a call from the page end the same way.
[ModelSearch](../models/ModelSearch.md) is the first user.

## Methods

- `ModalDockClient.of(api)`: the client of `api.modalDock`, the same one for every caller, so the chips of a page
  share one subscription. Without that API it answers a client that is not `available`.
- `available`: whether the page has a rail.
- `add({ title, restore, close })` -> the chip's id, or null without a rail.
- `remove(id)`: takes the chip off the rail; a second call does nothing.

A rail that refuses the list never breaks the page.

## Users (2026-12-24)

Every [ModelBrowserWindow](../model-browser/ModelBrowserWindow.md) minimises through it: the Hugging Face search and
the CivitAI browser.

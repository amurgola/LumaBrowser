# ModelBrowserWindows

`core/llm-server/ui/js/model-browser/ModelBrowserWindows.js`

Opens model browser windows of one kind. Every `open(options)` makes a window of its own through the `make`
function it was given, so one window can sit minimised on the app window's bottom rail, with its search and its open
model, while another is used. A window that closes is taken apart (`dispose()`), so the page never collects hidden
overlays.

- [SetupWiring](../page/SetupWiring.md) builds one for the Hugging Face search:
  `new ModelBrowserWindows((onClosed) => new ModelSearch({ getApi, onClosed }))`.
- [ImageSetupPanel](../image-setup/ImageSetupPanel.md) builds one for the CivitAI browser (`civitaiModal`).

## Methods

- `new ModelBrowserWindows(make)`: `make(onClosed)` returns a
  [ModelBrowserWindow](ModelBrowserWindow.md) that calls `onClosed(window)` after every close.
- `open(options)` -> the new window; `options` go to the window's own `open`.
- `count`: the windows that are open, minimised ones included. `isOpen()`: whether one is on the page.

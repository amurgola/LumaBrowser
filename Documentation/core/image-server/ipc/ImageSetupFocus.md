# ImageSetupFocus

`core/image-server/ipc/ImageSetupFocus.js`

Hands a model to the Image view of the LLM tab's Setup screen after an install that did not start there (a site setup). The main process stores the focus and opens Setup at the Image page. When the view opens, it takes the focus over IPC and shows that model.

## Methods

- `new ImageSetupFocus({ llmServerService })`.
- `open({ modelId?, dialog? })`:
  - Stores `{ modelId, dialog }`. `dialog` is `'tune'` or `'loras'`, and is kept only with a model.
  - Calls `llmServerService.openSetup({ page: 'image' })`. That opens Setup, and enables the LLM server feature as it always does.
- `take()` returns the stored focus once, then `null`. It is served as `core.imageServer.takeSetupFocus`.

## Why

The renderer pulls the focus when the Image view opens, instead of main pushing it. That way the hand-over does not depend on whether the LLM tab was already loaded, and the view only shows a model once.

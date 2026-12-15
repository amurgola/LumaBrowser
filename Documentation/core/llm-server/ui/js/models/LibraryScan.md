# LibraryScan

`core/llm-server/ui/js/models/LibraryScan.js`

"Scan other tools' libraries" under a model list, one [ResonantView](../resonant/ResonantView.md) drawing [LibraryScanMarkup](LibraryScanMarkup.md): runs the existing-library scan (LM Studio, Ollama, the Hugging Face cache; ComfyUI and friends for images), offers to link each found model into the models folder (never a copy), and asks Setup to refresh.

## Methods

- `LibraryScan.mount(mountEl, opts?)` inserts the action's element (`.ml-scan`) right after `mountEl` (appended inside it when it has no parent), mounts the view on it and returns it. Idempotent per element. `opts`: `api` (llmDiagAPI-shaped `scanExistingLibraries(args?)`, `importExistingModel(payload)`; defaults to `window.llmDiagAPI`, read at click time), `onRefresh` (default: dispatch `luma-models-changed` on window), `text` (`{ note, empty, more }` overrides), `importArgs(model)` (default `{ sourcePath: path, fileName: file }`), `pickDir()` (adds "Choose a folder", which rescans `{ roots: [dir] }`).
- Results list up to 50 models (via [ExistingLibraryView](../setup/ExistingLibraryView.md)), mark adopted ones done, offer "Import all" when more than one is importable, and show files that cannot be linked alone. One successful import, or an Import all with any success, refreshes once.

## Globals

Reads `window.llmDiagAPI` when no `api` is given; dispatches `luma-models-changed` on window.

## Changes (2026-12-14, view)

The action is a view: the scan button's label and lock, the body (failure, nothing found, or the found models) and each row's Import button and status are data the handlers write, not HTML painted into the body.

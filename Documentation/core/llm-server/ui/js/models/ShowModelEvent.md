# ShowModelEvent

`core/llm-server/ui/js/models/ShowModelEvent.js`

The window event (`luma-show-model`) that asks Setup to open the Models directory on one installed model: its card unfolded, its row expanded and highlighted. Sent by the Search models modal's "Show in Models" ([ModelSearchDownload](ModelSearchDownload.md)) and by [ModeToggle](../mode/ModeToggle.md) when main's `showSetup` names a model (a Hugging Face page install that just finished). Heard by [SetupMain](../setup-ui/SetupMain.md), which calls `ModelsCard.reveal`.

## Methods

- `ShowModelEvent.dispatch(win, path)`: `path` is the weights file.
- `ShowModelEvent.listen(win, fn)`: `fn(path)` for each request.

A request sent before anyone listens is held and handed to the first listener, once: a freshly opened LLM tab hears `showSetup` before Setup has started.

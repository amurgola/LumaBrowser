# CivitaiSetupProgress

`core/image-server/civitai/CivitaiSetupProgress.js`

Turns the image pipeline's model events into the short progress lines the setup island shows, and passes every event on unchanged.

## Methods

- `new CivitaiSetupProgress({ progress, forward, onEvent?, finishing })`:
  - `progress(text)`: the run's progress callback.
  - `forward(type, payload)`: the broadcast to every window.
  - `onEvent(type)`: called first on every event (the setup checks for Stop there).
  - `finishing`: the last line ("Writing the model settings" or "Filing it in the LoRA library").
- `send`: the `send(type, payload)` function the importer and the LoRA installer take.
- `handle(type, payload)`: one event to at most one line.
  - `file-start` gives "Starting the download of <file>".
  - `download` gives "Downloading <percent>% of <size>: <file>", once per whole percent. When the size is unknown it gives the bytes so far.
  - `verify` gives "Checking <file>".
  - After `file-done`: "Deriving the settings from the page and its sample images" while the recipe is still reading, otherwise the finishing line.

## Why

The numbers lead the download line because the island's pill cuts long text short. Progress events arrive many times a second, so only a change of whole percent becomes a new line.

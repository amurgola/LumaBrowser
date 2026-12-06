# HfInstallProgress

`core/llm-server/site-setup/HfInstallProgress.js`

Turns the model download's events into the one activity line the island shows while a Hugging Face page install runs: which file, how far, and the check after it.

## Methods

- `new HfInstallProgress({ progress, file, now? })`: `progress(text)` is the island's activity line.
- `on(type, payload)` takes the model event sink's events: `start`, `part` (split files: "part 2 of 3"), `companion-start` (switches to the projector or head), `resume`, `download` and `verify` (byte counts with a percentage), `done` ("Finishing the install").

## Why

Byte counts arrive many times a second; they are passed on at most every `MIN_INTERVAL_MS` (300 ms) for the same kind of line, while a change of step or of line kind (download to check) always goes through, so the island never hides the step it is on.

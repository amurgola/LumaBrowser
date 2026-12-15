# HelperModelHint

`core/llm-server/ui/js/setup-ui/defaults/HelperModelHint.js`

The "Helper model" row's caption (a `PollingHint`): nothing while off, "Pick
a model file below." or "Model file not found." for a missing file,
"Loading..." (polling every 1.5 s) while the server comes up, "Ready as
helper::<stem> on GPU n." once it serves, or the first line of the error.

## Methods

- `new HelperModelHint(ctx)` reads `api.getHelperModelStatus()`.
- `describe(status)` -> `{ text, delay }`, the delay 0 to stop.

## Changes (2026-12-13, ResonantJs view)

`paint(hint, status)` became `describe(status)`; [DefaultsCard](DefaultsCard.md) writes the words on the Helper model row.

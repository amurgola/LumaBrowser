# RamPinHint

`core/llm-server/ui/js/setup-ui/defaults/RamPinHint.js`

The "RAM pin" row's caption: pin progress, pinned size or refusal; keeps polling while enabled but not yet started.

## Methods

- `new RamPinHint(ctx, prefs)`; refreshes `prefs.ramPinStatus` on each status; `gb(bytes)`.
- `describe(status)` -> `{ text, delay }`: "Pinning 1.0 / 4.0 GB..." (polls every `POLL_MS`, 1.5 s), "Pinned 4.0 GB.", the error, or nothing (polling while the pin is enabled but the worker has not started).
- `refresh(write)` comes from [PollingHint](PollingHint.md).

## Globals

None.

## Changes (2026-11-22, framework refactor)

The RAM pin row moved to the Frameworks card; [RuntimesCard](../runtimes/RuntimesCard.md) owns the hint now (with `ctx.prefs`). `#ramPinHint` is drawn only in the frame of the framework that serves the default model, so the id stays unique.

## Changes (2026-12-13, ResonantJs view)

`paint(hint, status)` and the `#ramPinHint` span are gone. [RuntimesCard](../runtimes/RuntimesCard.md) hands `refresh` a `write` that puts the words on the RAM pin switch row of the frame serving the default model (its `.defaults-caption-hint`), and `null` when no such row is drawn.

## Changes (2026-12-28, the fix button)

`describe(status)` gives a failed pin's words through [RamPinBlocker](RamPinBlocker.md): the error, or, when the status carries a `fix`, a short "Blocked by the system limit on locked memory." plus `action: { label, title }` for the row's button. `runFix()` runs that fix through the API (`resolveRamPinBlocker`) and resolves `''` or the reason it did not work. [RuntimesCard](../runtimes/RuntimesCard.md) puts the button on the row and calls `runFix` when it is clicked.

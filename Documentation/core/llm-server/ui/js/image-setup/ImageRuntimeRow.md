# ImageRuntimeRow

`core/llm-server/ui/js/image-setup/ImageRuntimeRow.js`

Turns one image runtime of the detector view into the row [SetupTemplates](../setup-ui/SetupTemplates.md)`.RUNTIME_ROW` draws, the template the LLM runtime rows use: status badges in the head ("ready" needs the hardware AND an installed binary or a prebuilt asset for this host; "Update available" once the upstream check knows), the primary action, the details and the progress strip.

## Methods

- `ImageRuntimeRow.row(runtime, { progress, update, expanded, pending })` the row: `{ key, id, name, expanded, badges, primary, details, progress* }`. `progress` is the install-progress slot, `update` the cached upstream check (`null` until it answers), `pending` `{ key, label }` the button whose action runs (shown busy with that label).
- The primary action: Install for a missing runtime, Retry after a failed install, nothing while installing; an installed runtime shows Update when a newer release exists, a quiet "Up to date" state once the check answered, else an empty state slot.
- The details: the description, a manual-source build note, Version and Path, and the secondary actions of an installed runtime: Reinstall… (not while installing), Uninstall (managed), Clear registration (manual), Relocate….
- `badges(runtime, update)`; `strip(slot)` the progress strip's state (idle, a phase with bytes and a bar, indeterminate without a total, or "Failed: message" in the warning tone via `progressTone`); `phaseLabel(phase, percent)`.

## Globals

None.

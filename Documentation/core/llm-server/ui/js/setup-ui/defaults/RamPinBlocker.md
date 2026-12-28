# RamPinBlocker

`core/llm-server/ui/js/setup-ui/defaults/RamPinBlocker.js`

What a "RAM pin" row says and offers when the pin failed. Shared by the chat row
([RamPinHint](RamPinHint.md)) and the image row ([image RamPinHint](../../image-setup/RamPinHint.md)).

## Methods

- `describe(status)` -> `{ text, action }` for a status in the error state. With no `status.fix` the text is the
  error and `action` is null. With one, the text is `BLOCKED` ("Blocked by the system limit on locked memory.") and
  `action` is `{ label, title }`: the fix's label, and "Runs as administrator:" plus the command as the tooltip, so
  the command can be read before it is approved.
- `resolve(api)` -> `''` when `api.resolveRamPinBlocker()` worked, else the words saying why not (the reply's
  `error`, or `NOT_FIXED`).
- `WAITING`: the caption while the administrator prompt is open.

## Globals

None.

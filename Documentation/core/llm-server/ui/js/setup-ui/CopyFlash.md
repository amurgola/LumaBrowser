# CopyFlash

`core/llm-server/ui/js/setup-ui/CopyFlash.js`

Copies a command to the clipboard and shows "Copied" or "Copy failed" on a button's label for a moment, by writing a view's state, then puts the label back.

## Methods

- `CopyFlash.copy(target, prop, text)`: `target[prop]` is the label; it reads "Copied" or "Copy failed" for `MS` (1.5 s) and then its former words. Resolves true when the copy succeeded. Uses [Clipboard](../../dom/Clipboard.md).

## Globals

Reads `navigator.clipboard` through Clipboard.

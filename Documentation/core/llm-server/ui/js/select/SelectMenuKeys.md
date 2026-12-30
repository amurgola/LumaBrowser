# SelectMenuKeys

`core/llm-server/ui/js/select/SelectMenuKeys.js`

What a key press means to the shared dropdown list. It reads the event only, so any list that should answer the same
keys (the composer's model picker does) can ask it.

## Methods

- `opening(event)`: for a closed select. `null` when the key does not open the list, else `{ text }`: Enter, Space,
  the up and down arrows and F4 open it with `''`; a typed character opens it with that character. Keys held with
  Ctrl or the command key, and keys of a composition in progress, open nothing.
- `intent(event, { filtering, typing })`: for an open list (`typing`: a type-ahead word is being typed, so Space is its next character). `null` when the key is left to the filter box, else:

| Key | Intent |
|---|---|
| Escape, Alt + Up | `{ kind: 'close' }` |
| Enter | `{ kind: 'pick' }` |
| Tab | `{ kind: 'leave' }`: close, and let the focus move on |
| Up, Down | `{ kind: 'move', delta: -1 | 1 }` |
| Page Up, Page Down | `{ kind: 'move', delta: -PAGE | PAGE }` (`PAGE` is 8) |
| Home, End (no filter box) | `{ kind: 'edge', which: 'first' | 'last' }` |
| Space (no filter box) | `{ kind: 'pick' }`, or `{ kind: 'type', text: ' ' }` while typing ahead |
| A character (no filter box) | `{ kind: 'type', text }`: type-ahead |

With a filter box, Home, End, Space and characters belong to its text.

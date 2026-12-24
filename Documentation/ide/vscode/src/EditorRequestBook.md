# EditorRequestBook

`ide/vscode/src/EditorRequestBook.js`

The calls of the app's editor service the extension itself has out on the bridge (its inline code suggestions). Their
ids start with `ide-`, which tells them from the calls the Luma page makes through the same frames.

## Methods

- `EditorRequestBook.owns(requestId)`: an id this side made, pending or not.
- `settle(p)`: an `editor-response` frame; the call resolves with the body the app sent.
- `drop(requestId)`: the caller no longer waits; the call resolves with null.
- `open`, `take`, `failAll` from [PendingRequests](PendingRequests.md).

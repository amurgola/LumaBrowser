# PendingRequests

`ide/vscode/src/PendingRequests.js`

The requests a session has put on the bridge and not heard back about, each a promise kept under its requestId until
a frame settles it, the caller drops it, or the connection goes. Base of
[CommitRequestBook](CommitRequestBook.md) and [EditorRequestBook](EditorRequestBook.md).

## Methods

- `new PendingRequests(newId)`: `newId()` names the next request (a UUID by default).
- `open(send)` -> a promise; `send(requestId)` puts the request on the wire and returns false when it could not.
- `take(requestId)` -> the waiting `{ resolve, reject }`, no longer pending, or null.
- `failAll(reason)`.

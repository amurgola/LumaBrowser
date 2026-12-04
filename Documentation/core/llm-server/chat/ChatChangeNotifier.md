# ChatChangeNotifier

`core/llm-server/chat/ChatChangeNotifier.js`

The listener list behind `ChatStore#onChange`: one `{ kind, op, conversationIds }` event per committed batch of chat history writes.

## Methods

- `new ChatChangeNotifier({ isInTransaction, logger })`. `isInTransaction()` reports whether the database is inside a transaction a caller opened around the write.
- `subscribe(listener)` returns the unsubscribe function; a listener that is not a function throws.
- `notify(kind, op, conversationIds)`: `kind` is `'conversation'` or `'message'`, `op` is `'created'`, `'updated'` or `'deleted'` (anything else throws). Empty ids are dropped and duplicates folded; a batch with no ids left sends nothing. With no listeners it does nothing.

## Behaviour

- A listener that throws is logged (`[ChatStore] change listener failed:`) and skipped; the others still run and the write is unaffected.
- Inside a caller's transaction the event waits one microtask. better-sqlite3 transactions are synchronous, so by then the transaction has committed (or rolled back, in which case the event is a harmless false alarm).

## Why

The chat sidebars (through `ConversationChangeRelay`) and the phone sync both need to hear about writes made anywhere in the main process, without each writer having to remember to announce them.

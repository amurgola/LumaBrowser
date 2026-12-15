# PlainTextCompose

`core/text-editor/compose/PlainTextCompose.js`

The plain text kind of the compose tool: the messages for one turn and the reading of the reply. The model sees the instruction, 6000 characters before and 2000 after the `<write here>` mark, and the lookups it may still make. It answers in JSON: `{ "action": "lookup", "lookup": ..., "query": ... }` or `{ "action": "write", "text": ... }`.

## Methods

- `messages(context, instruction, before, after, lookupsLeft)`, `TEMPERATURE` (0.7), `CURSOR`.
- `responseFormat(lookupsLeft)`: with no lookups left the schema only allows `write`.
- `turn(reply)` -> `{ action, lookup, query, text }`. `lookupResult(lookup, query, result)`: the message carrying a lookup's answer.
- `text(written, before, after)`: the echo cut ([EchoCut](../EchoCut.md)) and the spaces that join it to the text around it.

# RuntimeFixCard

`core/llm-server/ui/js/chat/turns/RuntimeFixCard.js`

A one-click fix under a turn that failed with `RUNTIME_NOT_INSTALLED`: download
the runtime with live progress (`api.onRuntimeEvent`), then regenerate the turn.
A runtime with no installable build gets a pointer to Advanced / Setup instead.

## Methods

- `RuntimeFixCard.MARKUP`: the card in a turn's markup, shown only with that hint.
- `RuntimeFixCard.model(message)`: the card's variables; the busy state and status line live on the
  message (`_fixBusy`, `_fixStatus`), so a redraw keeps them.
- `handlers(message, turn)`: `installRuntime`.
- `RuntimeFixCard.progressText(type, payload)`: the status line per install event.

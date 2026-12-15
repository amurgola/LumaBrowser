# SchemaPresenter

`core/llm-server/ui/js/chat-ext/SchemaPresenter.js`

Presents a [SchemaCard](SchemaCard.md) as an overlay modal or inline in a host.

## Methods

- `openModal(schema, opts)`: a host appended to `<body>` holds the
  `.luma-modal-overlay`, card width `min(680px,92vw)`; a backdrop click
  cancels.
- `openInline(schema, opts)`: the card (class `luma-modal--inline`) fills
  `opts.host` (an empty setup view), replacing what it holds; without a host,
  the modal. Both resolve the model or `null` and empty what they mounted.

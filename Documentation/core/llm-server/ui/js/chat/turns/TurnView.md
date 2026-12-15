# TurnView

`core/llm-server/ui/js/chat/turns/TurnView.js`

One turn of the thread as a [ResonantView](../../resonant/ResonantView.md) on its own
`.cm-turn` element. The thread stays a plain container of turn elements (extensions,
shortcuts and the stream find turns by `.cm-turn[data-msg-id]`); each turn is a view
of its own, so a redraw touches only that turn and only what changed in it.

The host element is made from a static opening tag with bindings (its `data-msg-id`,
`data-streaming`, classes), the view is filled from a model of the message, and the
view is found again by its element.

## Methods

- `new TurnView({ message, host, markup, templates, handlers, model, resting, afterDraw })`:
  `model(message, turn)` gives the variables that follow the message; `resting` the
  ones only the turn changes (an open edit box, the copy flash), set once;
  `handlers(turn)` the view's handlers; `afterDraw(turn)` DOM work the view does not
  own (a live module moved into its slot, a sub-agent's answer patched in place).
- `draw()`: draws now and runs `afterDraw`; returns the turn.
- `refresh()`: writes the model of the message again.
- `set(values)`: writes some variables and draws them.
- `state`, `find(selector)`, `element`, `message`, `view`.
- `TurnView.of(element)`: the turn drawn on an element, or null.
- `TurnView.element(markup)`: one element made from static markup (a turn's host, the
  compaction pill, a menu's host).

An optional `onMediaLoaded()` set by the renderer redraws the turn's media when bytes
arrive ([ArtifactChips](ArtifactChips.md)).

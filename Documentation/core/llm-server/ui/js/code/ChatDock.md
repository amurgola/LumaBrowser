# ChatDock

`core/llm-server/ui/js/code/ChatDock.js`

The conversation docked beside the editor: the Chat button's preference
(`luma.code.chatDock`, docked unless '0') and the drag grip that sets
`--ce-chat-w` on `<body>` (`luma.code.chatDockWidth`, clamped to 320 px and
the window minus 480 px; double-click resets). The grip is a small
[ResonantView](../resonant/ResonantView.md) on `<body>` (in a
`display: contents` holder): its `dragging` class and pointer handlers are
bindings; the `ce-dock-dragging` class on `<body>` is written directly, as no
view owns `<body>`.

## Methods

- `wanted()`, `setWanted(on)` (dispatches `luma-code-dock`),
  `buttonState()` (`{ chatActive, chatTitle }` for the surface view's Chat
  button), `applyWidth(px)`, `clamp(width)`, `buildGrip(onResized)` (-> the grip).

## Globals

Writes `localStorage` keys above; dispatches the window event `luma-code-dock`.

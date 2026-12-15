# LiteServerBadge

`extensions/ai-chat/ui/lite-panel/LiteServerBadge.js`

Paints the compact LLM availability onto the shell toolbar's AI Chat button. The
button and its dot are in the shell's `index.html`, outside the panel's view, so they
are still patched by hand here (binding them needs `res-*` attributes in that file).

## Methods

- `new LiteServerBadge({ toggleBtn, stateDot })`.
- `paint(st)`: the dot class is `luma-dot ai-chat-state-dot`
  plus `ok` (ready), `busy` (starting, busy, waiting), `bad` (error), or
  `warn` for `off` when not configured; the toggle is enabled with title and
  aria-label "AI Chat: <label or status> (<model>)" or "AI Chat: No model
  configured, open the LLM tab".

## Globals

Reads the shell-owned `#aiChatToggle` and `#aiChatStateDot`.

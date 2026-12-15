# TabPreviewCard

`core/llm-server/ui/js/chat/turns/TabPreviewCard.js`

The browser-tab card at the end of a tool chain: live (an empty slot the native
view covers, the last still frame underneath, Open tab) while the agent drives
it, then the final frame. Controls never overlap the slot: the native view eats
input there.

The card is in the turn's markup after the chain (`MARKUP`), shown while the
message has a preview.

## Methods

- `model(message, streaming)`: the card's variables (label, icon, live, frame).
- `handlers()`: `openTab`.
- `place(turn)`: binds the live card's slot to the native view after each draw.
- `applyFrame(payload)`: a still frame (~0.7/s) stored on the live message and
  drawn into the live turn's card, never rebuilding the chain.

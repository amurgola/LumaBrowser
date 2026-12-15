# ComposerStrip

`core/llm-server/ui/js/chat/composer/ComposerStrip.js`

Base of the strips that sit above the composer:
[ConversationJobsStrip](../jobs/ConversationJobsStrip.md) (order 10),
[PlanPanel](../plan/PlanPanel.md) (order 20),
[PendingMessages](../pending/PendingMessages.md) (order 30) and game mode's
`GameStrip` (order 40). Each strip is a [ResonantView](../../resonant/ResonantView.md)
mounted once on a strip element of its own; the element is kept in the composer's wrap
while the subclass has something to show and removed when it has nothing.

## Methods

- `new ComposerStrip(ctx, className, order)`.
- `attach(bar)`: called on every conversation render; the composer bar is rebuilt each
  time, so the strip is put back with what it already knows.
- `paint()`: asks `viewState()`; null removes the strip. Otherwise the view is mounted
  into a new strip element the first time, given the state and flushed at once (the strip
  has its height before the composer bar is measured), and the element is placed.
- `unmount()`: removes the element and forgets the view.
- `createView()`: provided by the subclass, a new ResonantView of the strip (markup,
  templates, handlers).
- `viewState()`: provided by the subclass, `{ name: value }` of the view's variables, or null.

A repaint rewrites only what changed, so rows keep their elements, focus and hover.

## Order

Each strip is inserted before the first sibling strip with a higher order, else before
the composer, so the stack is always jobs, plan, queued messages, game strip, composer whichever of
them appeared first. The queue sits nearest the composer because it is what the reply
box feeds.

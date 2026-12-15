# StageInput

`extensions/desktop-integration/features/window-tabs/ui/StageInput.js`

Turns what the user does on a window tab's stage into the feature's `input`
events while Control is on (the [window tab page](window-tab.md) passes
`isActive`: Control on and the window alive).

- `key(event)`: plain characters are buffered 160 ms and sent as one
  `{ type: 'text' }`; other keys and modifier combos go as `{ type: 'keys' }`
  (`ctrl+shift+s`, `enter`, `left`, `f5`; Meta is `win`). Modifiers alone send
  nothing.
- `mouseUp(event)`: `{ type: 'click', nx, ny, button }`, the point as fractions
  of the video's picture (`object-fit: contain`); outside the picture nothing
  is sent.
- `wheel(event)`: batched 90 ms into `{ type: 'wheel', direction, amount }`,
  one notch per 100 px.
- `flushTyped()`: sends the buffered characters now (before a click or combo,
  and when Control turns off).

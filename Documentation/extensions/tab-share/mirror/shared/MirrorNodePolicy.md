# MirrorNodePolicy

`extensions/tab-share/mirror/shared/MirrorNodePolicy.js`

What a Live page share never copies. The host page applies it before anything
leaves ([MirrorSerializer](../page/MirrorSerializer.md)), and the guest's copy
applies it again before it builds anything ([MirrorDom](../frame/MirrorDom.md)),
so a guest is safe even from a host that sent something it should not have.

## Rules

- Elements never copied: `script`, `noscript`, `template`, `meta`, `base`,
  `object`, `embed`, `applet`, `frame`, `frameset`, `portal`. A `link` is
  copied only when its `rel` includes `stylesheet`.
- Attributes never copied: every `on...` handler, `referrerpolicy`, `nonce`,
  `integrity`, `crossorigin`, `ping`, `autofocus`, `autoplay`, `srcdoc`, and
  `src` on an `iframe` (a frame keeps its place in the layout but loads
  nothing).
- An address attribute (`href`, `src`, `xlink:href`, `action`, `formaction`,
  `poster`, `data`, `background`) that would run script (`javascript:`,
  `vbscript:`, however spaced or cased) becomes `#`.
- A password field's value is sent as dots of the same length; a hidden or file
  field's as nothing; the `value` attribute of password and hidden fields is
  dropped.

## Methods

- `keepsElement(tag, attributeOf)`.
- `attributeValue(tag, name, value, attributeOf)`: the value to copy, or null.
- `fieldValue(tag, type, value)`: what a guest sees of a field's value.
- `isLocalControl(tag, type)`: a `select`, or an `input` of type date, time,
  datetime-local, month, week, color or range. A guest works these in its own
  browser and only the chosen value travels
  ([MirrorFrameInput](../frame/MirrorFrameInput.md),
  [PageCapture](../page/PageCapture.md) `setValue`).

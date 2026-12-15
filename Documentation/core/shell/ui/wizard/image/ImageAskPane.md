# ImageAskPane

`core/shell/ui/wizard/image/ImageAskPane.js` (ES module)

The image step's first view, a shared question pane: Set it up and Skip for now cards; checkpoints the user already
has (ComfyUI, Forge, SD WebUI and friends, up to 8) arrive above them as the shared "already on this machine" fold,
each row linking that checkpoint, with "Or start fresh" over the cards.

## Methods

- `pane()`; `fill()`: scans once with `core.imageServer.scanExistingLibraries` (stays empty on failure) and writes the
  fold into the live pane. Skip resolves the step without marking it done; Set it up or a row opens the
  recommendation.

## Globals

Reads `window.ipcBridge.invoke`.

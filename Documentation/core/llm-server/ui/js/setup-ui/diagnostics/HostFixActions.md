# HostFixActions

`core/llm-server/ui/js/setup-ui/diagnostics/HostFixActions.js`

The fixes the Server Info cards offer for host problems, each reporting next to its button and re-probing when it changed something.

## Methods

- `new HostFixActions({ api, reload })`.
Each action takes the live entry of the card view it was clicked in and writes its status (`statusText`, `statusLineTone` through [StatusLine](../StatusLine.md)`.on`) and busy flag there, so the card redraws only that line. Made once by SetupMain (`cards.hostFixes`) and handed to the GPU and CUDA cards.

- `recoverGpu(device)`: elevated device restart (`recoverDisplayDevice`), re-probe after 3 s.
- `setAspmOff(prevent)`: PCIe Link State Power Management off (`setPcieAspmOff`), re-probe after 1.5 s.
- `applyPathFix(hint)`: `addNvidiaSmiToPath(hint.directory)`; an already-present PATH explains that the process did not inherit it and keeps the button enabled.
- `copyCommand(hint)`: the PowerShell line via [CopyFlash](../CopyFlash.md); "Copied" or "Copy failed" for 1.5 s.
- `dismissPathHint()`: `dismissNvidiaSmiPathHint()` then reload.

## Globals

Reads `navigator.clipboard` through Clipboard.
